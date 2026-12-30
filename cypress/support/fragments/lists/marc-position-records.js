import { DEFAULT_JOB_PROFILE_NAMES } from '../../constants';
import FileManager from '../../utils/fileManager';
import { randomNDigitNumber } from '../../utils/stringTools';
import QueryModal, { QUERY_OPERATIONS } from '../bulk-edit/query-modal';
import DataImport from '../data_import/dataImport';
import InventoryInstance from '../inventory/inventoryInstance';

// Every record of the fixtures has this placeholder at the start of its 245 $a. It is replaced by a prefix of the
// same length, so the record lengths and directories of the MARC file stay correct
const PREFIX_PLACEHOLDER = 'AT_C0000000_0000000000';

export const MARC_BIB_FIELD_OPTION = 'MARC bibliographic — MARC';

// Records with different 006, 007 and 008 control fields, one for every 006 type and 007 category
export const MARC_CONTROL_FIELD_RECORDS = {
  fixture: 'marcBibFileForMarcControlFieldPositions.mrc',
  names: {
    R1: 'R1 Books',
    R2: 'R2 Computer files',
    R3: 'R3 Maps',
    R4: 'R4 Mixed materials',
    R5: 'R5 Music',
    R6: 'R6 Continuing resources',
    R7: 'R7 Visual materials',
    R8: 'R8 R-multi',
    R9: 'R9 R-short',
    R10: 'R10 R-blank',
    R11: 'R11 R-fill',
    R12: 'R12 R-no006 R-no007',
    R13: 'R13 R-control 006',
    R14: 'R14 R-control 008',
    R15: 'R15 Tactile material',
    R16: 'R16 Projected graphic',
    R17: 'R17 Nonprojected graphic',
    R18: 'R18 Remote-sensing image',
    R19: 'R19 Unspecified',
  },
};

// Records with different Leader values
export const MARC_LEADER_RECORDS = {
  fixture: 'marcBibFileForMarcLeaderPositions.mrc',
  names: {
    R1: 'R1',
    R2: 'R2',
    R3: 'R3',
    R4: 'R4',
    R5: 'R5',
    R6: 'R6',
    R7: 'R7',
    R8: 'R8',
    R9: 'R9',
    R10: 'R10',
  },
};

export default {
  // Unique beginning of the 245 $a of the imported records, as long as the placeholder of the fixtures
  getPrefix(testCaseId) {
    return `AT_${testCaseId}_${randomNDigitNumber(10)}`;
  },

  // Returns the titles of the imported records: { R1: '<prefix> R1 Books', ... }
  getTitles(records, prefix) {
    return Object.fromEntries(
      Object.entries(records.names).map(([key, name]) => [key, `${prefix} ${name}`]),
    );
  },

  // Imports the records of the set with the default job profile, yields the ids of the created instances
  importViaApi(records, prefix) {
    const fileName = `${prefix}.mrc`;
    const filePath = `cypress/fixtures/${fileName}`;

    FileManager.readFile(`cypress/fixtures/${records.fixture}`).then((content) => {
      FileManager.createFile(filePath, content.replaceAll(PREFIX_PLACEHOLDER, prefix));
    });

    return DataImport.uploadFileViaApi(
      fileName,
      fileName,
      DEFAULT_JOB_PROFILE_NAMES.CREATE_INSTANCE_AND_SRS,
    ).then((createdRecords) => {
      const instanceIds = createdRecords.map((record) => record.instance.id).filter(Boolean);

      expect(instanceIds, 'instances created by the import').to.have.length(
        Object.keys(records.names).length,
      );

      return FileManager.deleteFile(filePath).then(() => instanceIds);
    });
  },

  deleteViaApi(instanceIds = []) {
    instanceIds.forEach((instanceId) => InventoryInstance.deleteInstanceViaApi(instanceId));
  },

  // Adds the "MARC 245 contains <prefix>" row which limits the results to the records of the run
  addPrefixFilterRow(prefix, row = 1) {
    QueryModal.addNewRow(row - 1);
    QueryModal.selectField(MARC_BIB_FIELD_OPTION, row);
    QueryModal.fillInMarcTag('245', row);
    QueryModal.selectOperator(QUERY_OPERATIONS.CONTAINS, row);
    QueryModal.fillInMarcValueTextfield(prefix, row);
  },
};
