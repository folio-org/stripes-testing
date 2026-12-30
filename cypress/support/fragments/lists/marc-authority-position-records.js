import { AUTHORITY_QUERY_FIELDS, DEFAULT_JOB_PROFILE_NAMES } from '../../constants';
import FileManager from '../../utils/fileManager';
import QueryModal, { QUERY_OPERATIONS } from '../bulk-edit/query-modal';
import DataImport from '../data_import/dataImport';
import MarcAuthority from '../marcAuthority/marcAuthority';
import MarcPositionRecords from './marc-position-records';

// Every record of the fixtures has this placeholder at the start of its 100 $a. It is replaced by a prefix of the
// same length, so the record lengths and directories of the MARC file stay correct
const PREFIX_PLACEHOLDER = 'AT_C0000000_0000000000';

export const MARC_AUTHORITY_FIELD_OPTION = 'MARC Authority — MARC';

// Records with different 008 control fields: A1 is the base record, the others differ from it in one or more positions
export const AUTHORITY_008_WHOLE_FIELD_RECORDS = {
  fixture: 'marcAuthFileForMarc008WholeField.mrc',
  names: {
    A1: 'A1 Full',
    A2: 'A2 Full cataloging source d',
    A3: 'A3 Short',
    A4: 'A4 Full other date',
  },
};

export const AUTHORITY_008_SINGLE_POSITION_RECORDS = {
  fixture: 'marcAuthFileForMarc008SinglePosition.mrc',
  names: {
    A1: 'A1 Full',
    A2: 'A2 Full cataloging source d',
    A3: 'A3 Short',
    A4: 'A4 Full other date',
    A5: 'A5 Reference',
    A6: 'A6 Other values',
  },
};

export const AUTHORITY_008_RANGE_RECORDS = {
  fixture: 'marcAuthFileForMarc008PositionRange.mrc',
  names: {
    B1: 'B1 Full',
    B2: 'B2 Full other date',
    B3: 'B3 Short',
    B4: 'B4 Other values',
    B5: 'B5 Fill and non-blank undefined',
    B6: 'B6 Non-blank 18-27',
  },
};

// Records with different Leader values
const LEADER_RECORD_NAMES = {
  A1: 'A1',
  A2: 'A2',
  A3: 'A3',
  A4: 'A4',
  A5: 'A5',
  A6: 'A6',
  A7: 'A7',
};

export const AUTHORITY_LEADER_SINGLE_POSITION_RECORDS = {
  fixture: 'marcAuthFileForMarcLeaderSinglePosition.mrc',
  names: LEADER_RECORD_NAMES,
};

export const AUTHORITY_LEADER_RANGE_RECORDS = {
  fixture: 'marcAuthFileForMarcLeaderPositionRange.mrc',
  names: LEADER_RECORD_NAMES,
};

export default {
  // Unique beginning of the 100 $a of the imported records, as long as the placeholder of the fixtures
  getPrefix: MarcPositionRecords.getPrefix,

  // Returns the headings of the imported records: { A1: '<prefix> A1 Full', ... }
  getHeadings: MarcPositionRecords.getTitles,

  // Imports the records of the set with the default job profile, yields the ids of the created authority records
  importViaApi(records, prefix) {
    const fileName = `${prefix}.mrc`;
    const filePath = `cypress/fixtures/${fileName}`;

    FileManager.readFile(`cypress/fixtures/${records.fixture}`).then((content) => {
      FileManager.createFile(filePath, content.replaceAll(PREFIX_PLACEHOLDER, prefix));
    });

    return DataImport.uploadFileViaApi(
      fileName,
      fileName,
      DEFAULT_JOB_PROFILE_NAMES.CREATE_AUTHORITY,
    ).then((createdRecords) => {
      const authorityIds = createdRecords.map((record) => record.authority.id).filter(Boolean);

      expect(authorityIds, 'authority records created by the import').to.have.length(
        Object.keys(records.names).length,
      );

      return FileManager.deleteFile(filePath).then(() => authorityIds);
    });
  },

  deleteViaApi(authorityIds = []) {
    authorityIds.forEach((authorityId) => MarcAuthority.deleteViaAPI(authorityId, true));
  },

  // Adds the "Authority — Heading contains <prefix>" row which limits the results to the records of the run
  addHeadingFilterRow(prefix, row = 1) {
    QueryModal.addNewRow(row - 1);
    QueryModal.selectField(AUTHORITY_QUERY_FIELDS.AUTHORITY_HEADING, row);
    QueryModal.selectOperator(QUERY_OPERATIONS.CONTAINS, row);
    QueryModal.fillInValueTextfield(prefix, row);
  },
};
