import { HTML, including } from '@interactors/html';
import { Marc, Record } from 'marcjs';
import { Readable } from 'stream';
import {
  Button,
  Checkbox,
  Modal,
  MultiColumnList,
  MultiColumnListCell,
  NavListItem,
  Pane,
  PaneHeader,
  Section,
} from '../../../../interactors';
import DataImportUploadFile from '../../../../interactors/dataImportUploadFile';
import { JOB_STATUS_NAMES, EXISTING_RECORD_NAMES } from '../../constants';
import { getLongDelay } from '../../utils/cypressTools';
import FileManager from '../../utils/fileManager';
import { escapeRegex } from '../../utils/stringTools';
import MarcAuthorities, {
  defaultLDR,
  valid008ValuesString,
} from '../marcAuthority/marcAuthorities';
import MarcAuthoritiesSearch from '../marcAuthority/marcAuthoritiesSearch';
import MarcAuthority from '../marcAuthority/marcAuthority';
import QuickMarcEditor from '../quickMarcEditor';
import TopMenu from '../topMenu';
import JobProfiles from './job_profiles/jobProfiles';
import Logs from './logs/logs';
import { DataImportAPI } from './dataImportAPI';

const sectionPaneJobsTitle = Section({ id: 'pane-jobs-title' });
const actionsButton = Button('Actions');
const deleteLogsButton = Button('Delete selected logs');
const jobLogsList = Pane({ id: 'pane-logs-title' });
const selectAllCheckbox = Checkbox({ name: 'selected-all' });
const deleteLogsModal = Modal('Delete data import logs?');
const deleteLogsModalCancelButton = deleteLogsModal.find(Button('No, do not delete'));
const deleteLogsModalConfirmButton = deleteLogsModal.find(Button('Yes, delete'));
const logsPane = Pane('Logs');
const logsPaneHeader = PaneHeader({ id: 'paneHeaderpane-logs-title' });
const orChooseFilesButton = Button('or choose files');
const cancelImportJobModal = Modal('Cancel import job?');
const cancelMultipleImportJobModal = Modal('Cancel multipart import job?');
const yesButton = Button('Yes, cancel import job');
const cancelButton = Button('No, do not cancel import');
const dataImportNavSection = Pane({ id: 'app-settings-nav-pane' });
const importBlockedModal = Modal('Import blocked');
const inconsistentFileExtensionsModal = Modal('Inconsistent file extensions');
const fileUploadPane = Pane('Files');
const buttonCancel = Button('Cancel');
const chooseOtherFilesButton = Button('Choose other files to upload');

const uploadFile = (filePathName, fileName) => {
  cy.expect(sectionPaneJobsTitle.exists());
  cy.get('input[type=file]', getLongDelay()).attachFile({ filePath: filePathName, fileName });
  cy.wait(15000);
};

// used for production tenants
const uploadFileIfDeleteButtonNotDisplayed = (filePathName, fileName) => {
  cy.then(() => DataImportUploadFile().isDeleteFilesButtonExists()).then(
    (isDeleteFilesButtonExists) => {
      if (isDeleteFilesButtonExists) {
        cy.log('Delete Files button is displayed - File upload already in progress. Skipping test');
      } else {
        cy.log('Delete Files button is not displayed');
        cy.expect(sectionPaneJobsTitle.exists());
        cy.get('input[type=file]', getLongDelay()).attachFile({ filePath: filePathName, fileName });
        cy.wait(15000);
      }
    },
  );
};

const uploadBunchOfDifferentFiles = (fileNames) => {
  const arrayOfFiles = [];
  for (let i = 0; i < fileNames.length; i++) {
    arrayOfFiles.push(fileNames[i]);
  }
  cy.get('input[type=file]').attachFile(arrayOfFiles);
  cy.wait(5000);
  cy.get('#pane-upload', getLongDelay()).find('div[class^="progressInfo-"]').should('not.exist');
  cy.wait(1500);
};

const uploadBunchOfFiles = (editedFileName, numberOfFiles, finalFileName) => {
  const arrayOfFiles = [];

  for (let i = 0; i < numberOfFiles; i++) {
    FileManager.readFile(`cypress/fixtures/${editedFileName}`).then((actualContent) => {
      const fileName = `${finalFileName + i}.mrc`;

      FileManager.createFile(`cypress/fixtures/${fileName}`, actualContent);
      arrayOfFiles.push(fileName);
    });
  }
  cy.get('input[type=file]').attachFile(arrayOfFiles);
  cy.get('#pane-upload', getLongDelay()).find('div[class^="progressInfo-"]').should('not.exist');
};

const waitLoading = () => {
  cy.expect(sectionPaneJobsTitle.exists());
  cy.expect(sectionPaneJobsTitle.find(HTML(including('Loading'))).absent());
  cy.expect(logsPaneHeader.find(actionsButton).exists());
};

const getLinkToAuthority = (title) => cy.then(() => Button(title).href());

// file to upload - MarcAuthority.defaultAuthority
// link to visit - defined with the parameter MarcAuthority.defaultAuthority.headingReference
const importFile = (profileName, uniqueFileName) => {
  uploadFile(MarcAuthority.defaultAuthority.name, uniqueFileName);

  JobProfiles.waitLoadingList();
  JobProfiles.select(profileName);
  JobProfiles.runImportFile();
  JobProfiles.waitFileIsImported(uniqueFileName);
  JobProfiles.openFileRecords(uniqueFileName);

  getLinkToAuthority(MarcAuthority.defaultAuthority.headingReference).then((link) => {
    const jobLogEntriesUid = link.split('/').at(-2);
    const recordId = link.split('/').at(-1);

    cy.intercept({
      method: 'GET',
      url: `/metadata-provider/jobLogEntries/${jobLogEntriesUid}/records/${recordId}`,
    }).as('getRecord');

    cy.visit(link);

    cy.wait('@getRecord', getLongDelay()).then((request) => {
      const internalAuthorityId = request.response.body.relatedAuthorityInfo.idList[0];

      cy.visit(TopMenu.marcAuthorities);
      MarcAuthoritiesSearch.searchBy(
        'Uniform title',
        MarcAuthority.defaultAuthority.headingReference,
      );
      MarcAuthorities.select(internalAuthorityId);
      MarcAuthority.waitLoading();
    });
  });
};

// Shared by editMarcFieldsInAllRecords and createMarcFile. '\\' = blank, matching how default
// LDR/008 constants (e.g. QuickMarcEditor.defaultValidLdr) are written.
const toMarcIndicator = (indicator) => (indicator === '\\' ? ' ' : indicator);
const toMarcBlanks = (content) => content.split('\\').join(' ');
const parseSubfields = (content) => content
  .split(/\$(?=\S)/)
  .filter(Boolean)
  .flatMap((part) => [part[0], part.slice(1).trim()]);
const toMarcField = ({ tag, content, indicators }) => (indicators
  ? [tag, indicators.map(toMarcIndicator).join(''), ...parseSubfields(content)]
  : [tag, content]);

// Tags < '010' are control fields (no indicators/subfields); >= '010' are data fields.
const isControlFieldTag = (tag) => tag < '010';

const MARC_FILE_DEFAULTS = {
  [EXISTING_RECORD_NAMES.MARC_BIBLIOGRAPHIC]: {
    ldr: QuickMarcEditor.defaultValidLdr,
    defaultFields: { '008': QuickMarcEditor.defaultValidInstance008ValuesString },
  },
  [EXISTING_RECORD_NAMES.MARC_AUTHORITY]: {
    ldr: defaultLDR,
    // No default 001 - it's the natural ID and must be unique, so supply your own
    defaultFields: { '008': valid008ValuesString },
  },
  [EXISTING_RECORD_NAMES.MARC_HOLDINGS]: {
    ldr: QuickMarcEditor.defaultValidHoldingsLdr,
    defaultFields: { '008': QuickMarcEditor.defaultValidHoldings008ValuesString },
  },
};

// Builds a marcjs Record from a flat { tag, content, indicators }[] list on top of the record
// type's default LDR/008. 'LDR' is the leader pseudo-tag (not repeatable - throws if given twice).
// content: null omits the field entirely; undefined keeps it but empty; a string sets it.
// indicators: data fields only, defaults to ['\\', '\\'] when omitted.
// Defaults (LDR/008, and only those) are used only when the caller gives no entry for that tag at
// all; nothing is ever required, since testing a missing/malformed field is a legitimate use case.
const buildMarcRecord = (recordType, fields = []) => {
  const defaults = MARC_FILE_DEFAULTS[recordType];
  if (!defaults) {
    throw new Error(
      `createMarcFile: unknown record type "${recordType}" - expected one of: ${Object.keys(
        MARC_FILE_DEFAULTS,
      ).join(', ')}`,
    );
  }

  const ldrEntries = fields.filter((field) => field.tag === 'LDR');
  if (ldrEntries.length > 1) {
    throw new Error(
      `createMarcFile: ${ldrEntries.length} LDR entries provided - LDR is not repeatable`,
    );
  }
  const ldrOverride = ldrEntries[0]?.content;
  const leader = toMarcBlanks(ldrOverride ?? defaults.ldr);

  const defaultFieldTags = Object.keys(defaults.defaultFields);
  const resolvedDefaultFields = defaultFieldTags.flatMap((tag) => {
    const providedEntries = fields.filter((field) => field.tag === tag);
    if (providedEntries.length === 0) {
      return [{ tag, content: defaults.defaultFields[tag] }];
    }
    return providedEntries.filter((field) => field.content !== null);
  });

  const otherFields = fields
    .filter((field) => field.tag !== 'LDR' && !defaultFieldTags.includes(field.tag))
    .filter((field) => field.content !== null);

  const record = new Record();
  record.leader = leader;

  [...resolvedDefaultFields, ...otherFields].forEach((field) => {
    if (isControlFieldTag(field.tag)) {
      record.append([field.tag, toMarcBlanks(field.content ?? '')]);
    } else {
      record.append(
        toMarcField({
          tag: field.tag,
          indicators: field.indicators ?? ['\\', '\\'],
          content: field.content ?? '',
        }),
      );
    }
  });

  return record;
};

export default {
  ...DataImportAPI,
  importFile,
  uploadFile,
  uploadFileIfDeleteButtonNotDisplayed,
  uploadBunchOfFiles,
  waitLoading,
  uploadBunchOfDifferentFiles,

  // actions
  importFileForBrowse(profileName, fileName) {
    JobProfiles.waitLoadingList();
    JobProfiles.search(profileName);
    JobProfiles.runImportFile();
    Logs.waitFileIsImported(fileName);
    Logs.checkStatusOfJobProfile(JOB_STATUS_NAMES.COMPLETED);
    Logs.openFileDetails(fileName);
  },

  uploadExportedFile(fileName) {
    cy.get('input[type=file]', getLongDelay()).attachFile(fileName);
    cy.get('div[class^="progressInfo-"]', getLongDelay()).should('not.exist');
  },

  getLinkToAuthority: (title) => cy.then(() => Button(title).href()),

  cancelDeleteImportLogs: () => {
    cy.do(deleteLogsModalCancelButton.click());
    cy.expect(deleteLogsModal.absent());
  },

  confirmDeleteImportLogs: () => {
    cy.do(deleteLogsModalConfirmButton.click());
    cy.expect(deleteLogsModal.absent());
  },

  getLogsHrIdsFromUI: (logsCount = 25) => {
    const hrIdColumnIndex = 9;
    const cells = [];

    new Array(logsCount).fill(null).forEach((_, index) => {
      cy.do(
        jobLogsList
          .find(MultiColumnListCell({ row: index, columnIndex: hrIdColumnIndex }))
          .perform((element) => {
            cells.push(element?.textContent);
          }),
      );
    });

    return cy.wrap(cells);
  },

  openActionsMenu: () => cy.do(actionsButton.click()),

  openDeleteImportLogsModal: () => {
    cy.do([actionsButton.click(), deleteLogsButton.click()]);

    cy.expect(deleteLogsModal.exists());
  },

  selectAllLogs: () => cy.do(selectAllCheckbox.click()),

  selectLog: (row = 0) => {
    cy.do(
      jobLogsList
        .find(MultiColumnListCell({ row, columnIndex: 0 }))
        .find(Checkbox())
        .click(),
    );
  },

  checkMultiColumnListRowsCount: (count) => cy.expect(MultiColumnList().has({ rowCount: count })),

  // The file upload area is in the "Jobs" pane (first pane)
  verifyUploadAreaInJobsPane: () => {
    cy.expect([
      sectionPaneJobsTitle
        .find(HTML(including('Drag and drop to start a new data import job')))
        .exists(),
      sectionPaneJobsTitle.find(orChooseFilesButton).exists(),
    ]);
  },

  verifyManageButtonAbsent: () => cy.expect(Button('Manage').absent()),

  checkIsLandingPageOpened: () => {
    cy.expect(sectionPaneJobsTitle.find(orChooseFilesButton).exists());
    cy.expect(logsPaneHeader.find(actionsButton).exists());
  },

  editMarcFile(editedFileName, finalFileName, stringToBeReplaced, replaceString) {
    // stringToBeReplaced and replaceString must be array. Array length must be equal
    FileManager.readFile(`cypress/fixtures/${editedFileName}`).then((actualContent) => {
      const content = actualContent.split('\n');
      let firstString = content[0].slice();

      for (let i = 0; i < stringToBeReplaced.length; i++) {
        firstString = firstString.replace(stringToBeReplaced[i], replaceString[i]);
      }

      content[0] = firstString;
      FileManager.createFile(`cypress/fixtures/${finalFileName}`, content.join('\n'));
    });
  },

  editMarcFileAddNewRecords(editedFileName, finalFileName, fileWithContentForEdit) {
    FileManager.readFile(`cypress/fixtures/${editedFileName}`).then((actualContent) => {
      const currentContent = actualContent;

      FileManager.readFile(`cypress/fixtures/${fileWithContentForEdit}`).then((content) => {
        const contentForEdit = content;
        const newContent = currentContent.concat(contentForEdit);

        FileManager.createFile(`cypress/fixtures/${finalFileName}`, newContent);
      });
    });
  },

  // Adds, edits, and removes MARC fields in every record of a (possibly multi-record) ".mrc" file,
  // using marcjs to keep the leader/directory correctly in sync - a plain text edit (editMarcFile)
  // cannot do this once a field's byte length changes, e.g. when a field is added or removed.
  // Field specs use the same { tag, indicators, content } shape as cy.createMarcAuthorityViaAPI /
  // cy.createMarcBibliographicViaAPI ('\\' = blank indicator, content = "$a foo $b bar"); omit
  // `indicators` for a control field (e.g. tag '001').
  //  - addFields: [{ tag, indicators, content }] - appended to every record
  //  - removeTags: ['670', '953'] - every field with one of these tags is removed
  //  - removeFields: [{ tag, occurrence = 0 }] - removes just the Nth (0-based) existing field
  //    with that tag, unlike removeTags which removes every occurrence
  //  - editFields: [{ tag, content, indicators, occurrence = 0 }] - replaces the content (and, if
  //    given, the indicators) of the Nth (0-based) existing field with that tag; indicators are
  //    left as-is when not provided
  //  - replaceInValues: [{ from, to }] - replaces `from` with `to` in every control field value and
  //    subfield value; a string `from` matches only where it is not part of a longer number (no
  //    digit right before or after it), so '83169267' does not match inside 'n83169267388643';
  //    a RegExp `from` (with the g flag) is used as is, and `to` can refer to its groups ($1...).
  //    E.g. run-specific natural IDs:
  //    { from: '93094742', to: `93094742${runSuffix}` } turns 010 $a "n  93094742" into
  //    "n  93094742<runSuffix>" (natural ID "n93094742<runSuffix>")
  editMarcFieldsInAllRecords(
    inputFileName,
    outputFileName,
    {
      addFields = [],
      removeTags = [],
      removeFields = [],
      editFields = [],
      replaceInValues = [],
    } = {},
  ) {
    const notInLongerNumber = (text) => new RegExp(`(?<![0-9])${escapeRegex(text)}(?![0-9])`, 'g');
    const replacements = replaceInValues.map(({ from, to }) => ({
      pattern: from instanceof RegExp ? from : notInLongerNumber(from),
      to,
    }));
    // data field: [tag, indicators, code, value, code, value...]: values are at odd indexes after 2
    const isValue = (index) => index > 2 && index % 2 === 1;
    function replaceValue(value) {
      return replacements.reduce((result, { pattern, to }) => result.replace(pattern, to), value);
    }

    return FileManager.readFile(`cypress/fixtures/${inputFileName}`).then((fileContent) => {
      const readable = new Readable();
      readable.push(Buffer.from(fileContent, 'utf8'));
      readable.push(null);

      const reader = Marc.stream(readable, 'Iso2709');
      const updatedRecords = [];

      return new Promise((resolve, reject) => {
        reader.on('data', (record) => {
          record.fields = record.fields.filter((field) => !removeTags.includes(field[0]));

          removeFields.forEach(({ tag, occurrence = 0 }) => {
            const matchingIndexes = record.fields
              .map((field, index) => (field[0] === tag ? index : -1))
              .filter((index) => index !== -1);
            const targetIndex = matchingIndexes[occurrence];
            if (targetIndex === undefined) return;
            record.fields.splice(targetIndex, 1);
          });

          editFields.forEach(({ tag, content, indicators, occurrence = 0 }) => {
            const matchingIndexes = record.fields
              .map((field, index) => (field[0] === tag ? index : -1))
              .filter((index) => index !== -1);
            const targetIndex = matchingIndexes[occurrence];
            if (targetIndex === undefined) return;

            const existingField = record.fields[targetIndex];
            const existingIndicators =
              existingField.length > 2 ? [existingField[1][0], existingField[1][1]] : undefined;
            record.fields[targetIndex] = toMarcField({
              tag,
              content,
              indicators: indicators || existingIndicators,
            });
          });

          addFields.forEach((field) => record.append(toMarcField(field)));

          if (replacements.length) {
            // control field: [tag, value]
            record.fields = record.fields.map((field) => {
              if (field.length === 2) return [field[0], replaceValue(field[1])];
              return field.map((part, index) => (isValue(index) ? replaceValue(part) : part));
            });
          }

          updatedRecords.push(record.as('iso2709'));
        });
        reader.on('error', reject);
        reader.on('end', () => resolve(updatedRecords.join('')));
      }).then((updatedContent) => FileManager.createFile(`cypress/fixtures/${outputFileName}`, updatedContent));
    });
  },

  // Builds a MARC file from scratch - see buildMarcRecord above for the field spec.
  // For cases the API is too strict for (negative tests) or where import itself is under test.
  // One record: pass `fields`. Several records: pass `records` - an array of field lists, one per
  // record (the records are just concatenated, that is how a multi-record MARC file looks).
  createMarcFile({
    fileName,
    recordType = EXISTING_RECORD_NAMES.MARC_BIBLIOGRAPHIC,
    fields,
    records,
  } = {}) {
    const recordsFields = records ?? [fields];
    const content = recordsFields
      .map((recordFields) => buildMarcRecord(recordType, recordFields).as('iso2709'))
      .join('');

    return FileManager.createFile(`cypress/fixtures/${fileName}`, content);
  },

  replace999SubfieldsInPreupdatedFile(exportedFileName, preUpdatedFileName, finalFileName) {
    FileManager.readFile(`cypress/fixtures/${exportedFileName}`).then((actualContent) => {
      const lines = actualContent.split('');
      const field999data = lines[lines.length - 2];
      FileManager.readFile(`cypress/fixtures/${preUpdatedFileName}`).then((updatedContent) => {
        const content = updatedContent.split('\n');
        let firstString = content[0].slice();
        firstString = firstString.replace(
          'ff000000000-0000-0000-0000-000000000000i00000000-0000-0000-0000-000000000000',
          field999data,
        );
        content[0] = firstString;
        FileManager.createFile(`cypress/fixtures/${finalFileName}`, content.join('\n'));
      });
    });
  },

  // checks
  verifyDataImportLogsDeleted(oldLogsHrIds) {
    cy.get('body').then(($body) => {
      if (!$body.find('#job-logs-list').length) {
        cy.expect(jobLogsList.absent());
        return;
      }
      cy.expect(selectAllCheckbox.is({ disabled: false }));
      // since data import landing page displays latest 25 logs at a time,
      // when there are more than 25 logs and after deleting current logs, new logs will be displayed.
      // so we need to verify that the hrIds of new logs are different from those of previous logs.
      this.getLogsHrIdsFromUI().then((newLogsHrIds) => {
        const isLogsDeleted = newLogsHrIds.every((log) => !oldLogsHrIds.includes(log));

        expect(isLogsDeleted).to.equal(true);
      });
    });
  },

  verifyAllLogsCheckedStatus: ({ logsCount = 25, checked = true }) => {
    new Array(logsCount).fill(null).forEach((_, index) => {
      cy.expect(
        jobLogsList
          .find(MultiColumnListCell({ row: index, columnIndex: 0 }))
          .find(Checkbox())
          .is({ checked }),
      );
    });
  },

  verifyLogsPaneSubtitleExist: (count = 25) => {
    const subtitle = `${count} log${count > 1 ? 's' : ''} selected`;

    cy.expect(logsPane.has({ subtitle }));
  },

  verifyLogsPaneSubtitleAbsent: () => cy.expect(logsPane.find(HTML(including('selected'))).absent()),
  verifyChooseFileButtonState: ({ isDisabled }) => cy.expect(orChooseFilesButton.has({ disabled: isDisabled })),

  verifyDeleteLogsButtonDisabled: () => {
    cy.wait(1500);
    cy.do(actionsButton.click());
    cy.wait(1500);
    cy.expect(deleteLogsButton.is({ disabled: true }));
  },

  verifyUploadState: () => {
    // multiple users to be running Data Import in the same Tenant at the same time
    // because this is possible by design
    // that's why we need waiting until previous file will be uploaded, reload page and delete uploaded file
    waitLoading();
    cy.wait(15000);
    cy.allure().startStep('Delete files before upload file');
    cy.then(() => DataImportUploadFile().isDeleteFilesButtonExists()).then(
      (isDeleteFilesButtonExists) => {
        if (isDeleteFilesButtonExists) {
          cy.do(Button('Delete files').click());
          cy.expect(Button('or choose files').exists());
          cy.allure().endStep();
        }
      },
    );
  },

  clickResumeButton: () => {
    cy.expect(sectionPaneJobsTitle.find(Button('Resume')).exists());
    cy.do(sectionPaneJobsTitle.find(Button('Resume')).click());
  },

  clickDeleteFilesButton: () => {
    cy.do(sectionPaneJobsTitle.find(Button('Delete files')).click());
  },

  // The uploaded file (not imported yet) is removed with the trashcan of its entry in the "Files" pane
  deleteUploadedFileWithTrashcan: () => {
    const deleteUploadedFileModal = Modal('Delete uploaded file?');

    cy.do(fileUploadPane.find(Button({ icon: 'trash' })).click());
    cy.expect(deleteUploadedFileModal.exists());
    cy.do(deleteUploadedFileModal.find(Button('Yes, delete')).click());
    cy.expect(deleteUploadedFileModal.absent());
  },

  deleteImportJob: (fileName) => {
    cy.get('div[class^="listContainer-"]')
      .contains('li[class^="job-"]', fileName)
      .should('be.visible')
      .within(() => {
        cy.get('button[icon="trash"]').should('be.visible').click();
      });
    cy.wait(1000);
  },

  verifyTrashIconInvisibleForUser: () => {
    cy.get('div[class^="listContainer-"] button[icon="trash').should('have.length', 0);
  },

  verifyCancelImportJobModal: () => {
    DataImportAPI.getSplitStatus().then(({ body: { splitStatus } }) => {
      if (splitStatus === false) {
        const headerModalContent = 'Are you sure that you want to cancel this import job?';
        const modalContent =
          'Note: Cancelled jobs cannot be restarted. Records created or updated before\nthe job is cancelled cannot yet be reverted.';
        cy.expect([
          cancelImportJobModal.exists(),
          cancelImportJobModal.find(HTML(including(headerModalContent))).exists(),
          cancelImportJobModal.find(HTML(including(modalContent))).exists(),
          cancelImportJobModal.find(cancelButton, { disabled: true }).exists(),
          cancelImportJobModal.find(yesButton, { disabled: false }).exists(),
        ]);
      } else {
        const headerModalContent =
          'Are you sure that you want to cancel this multipart import job?';

        cy.expect([
          cancelMultipleImportJobModal.exists(),
          cancelMultipleImportJobModal.find(HTML(including(headerModalContent))).exists(),
          cancelMultipleImportJobModal.find(HTML(including('Please note:'))).exists(),
          cancelMultipleImportJobModal
            .find(HTML(including('Cancelled jobs cannot be restarted.')))
            .exists(),
          cancelMultipleImportJobModal
            .find(
              HTML(
                including(
                  'Records created or updated before the job is cancelled cannot be reverted',
                ),
              ),
            )
            .exists(),
          cancelMultipleImportJobModal
            .find(HTML(including(' job parts have already been processed and will ')))
            .exists(),
          cancelMultipleImportJobModal
            .find(
              HTML(
                including(
                  ' remaining job parts including any that are currently in progress and all that have not yet started ',
                ),
              ),
            )
            .exists(),
          cancelMultipleImportJobModal.find(cancelButton, { disabled: true }).exists(),
          cancelMultipleImportJobModal.find(yesButton, { disabled: false }).exists(),
        ]);
      }
    });
  },

  confirmDeleteImportJob: () => {
    DataImportAPI.getSplitStatus().then(({ body: { splitStatus } }) => {
      if (splitStatus === false) {
        cy.wait(1000);
        cy.do(cancelImportJobModal.find(yesButton).click());
      } else {
        cy.wait(1000);
        cy.do(cancelMultipleImportJobModal.find(yesButton).click());
      }
    });
  },

  cancelDeleteImportJob: () => {
    DataImportAPI.getSplitStatus().then(({ body: { splitStatus } }) => {
      if (splitStatus === false) {
        cy.do(cancelImportJobModal.find(cancelButton).click());
        cy.expect(cancelImportJobModal.absent());
      } else {
        cy.do(cancelMultipleImportJobModal.find(cancelButton).click());
        cy.expect(cancelMultipleImportJobModal.absent());
      }
    });
  },

  waitFileIsUploaded: () => {
    // TODO need to wait until big file is uploaded
    cy.wait(40000);
  },

  uploadFileAndRetry(filePathName, fileName, maxRetries = 10) {
    let retryCount = 0;
    function upload() {
      waitLoading();
      cy.then(() => DataImportUploadFile().isDeleteFilesButtonExists()).then(
        (isDeleteFilesButtonExists) => {
          if (isDeleteFilesButtonExists && retryCount < maxRetries) {
            cy.reload();
            cy.wait(4000);
            retryCount++;
            upload();
          } else {
            uploadFile(filePathName, fileName);
          }
        },
      );
    }
    upload();
  },

  uploadBunchOfFilesWithDifferentFileExtensions(
    firstFileName,
    secondFileName,
    firstFinalFileName,
    secondFinalFileName,
  ) {
    const arrayOfFiles = [];

    FileManager.readFile(`cypress/fixtures/${firstFileName}`).then((actualContent) => {
      const fileName = `${firstFinalFileName}.mrc`;

      FileManager.createFile(`cypress/fixtures/${fileName}`, actualContent);
      arrayOfFiles.push(fileName);
    });
    FileManager.readFile(`cypress/fixtures/${secondFileName}`).then((actualContent) => {
      const fileName = `${secondFinalFileName}.txt`;

      FileManager.createFile(`cypress/fixtures/${fileName}`, actualContent);
      arrayOfFiles.push(fileName);
    });

    cy.get('input[type=file]').attachFile(arrayOfFiles);
  },

  verifyDataImportProfiles(profiles) {
    cy.expect(dataImportNavSection.find(NavListItem(profiles)).exists());
  },

  selectDataImportProfile(profile) {
    cy.do(dataImportNavSection.find(NavListItem(profile)).click());
  },

  cancelBlockedImportModal() {
    cy.do(importBlockedModal.find(buttonCancel).click());
    cy.expect(importBlockedModal.absent());
  },

  chooseOtherFilesBlockedImportModal() {
    cy.get('input[type="file"]').then(($input) => {
      cy.spy($input[0], 'click').as('filePickerOpened');
    });
    cy.do(importBlockedModal.find(chooseOtherFilesButton).click());
    cy.expect(importBlockedModal.absent());
    cy.get('@filePickerOpened').should('have.been.called');
  },

  verifyImportBlockedModal({ noExtension = false } = {}) {
    cy.expect([
      importBlockedModal.exists(),
      importBlockedModal
        .find(
          HTML(
            including(
              noExtension
                ? 'You cannot upload a file without a file extension'
                : 'You cannot upload files with this file extension',
            ),
          ),
        )
        .exists(),
      importBlockedModal.find(buttonCancel).exists(),
      importBlockedModal.find(chooseOtherFilesButton).exists(),
    ]);
  },

  verifyFileIsImported(fileName) {
    cy.expect(
      Pane({ id: 'pane-upload' })
        .find(HTML(including(fileName)))
        .exists(),
    );
    cy.get('#job-profiles-list').should('exist');
  },
  verifyInconsistentFileExtensionsModal() {
    cy.expect([
      inconsistentFileExtensionsModal.exists(),
      inconsistentFileExtensionsModal
        .find(
          HTML(
            including(
              'You cannot upload files with different extensions. Please upload files with the same extension',
            ),
          ),
        )
        .exists(),
      inconsistentFileExtensionsModal.find(Button('Cancel')).exists(),
      inconsistentFileExtensionsModal.find(Button('Choose other files to upload')).exists(),
    ]);
  },
  verifyUploadSectionHasNoUplodedFiles() {
    cy.expect(sectionPaneJobsTitle.find(Button('or choose files')).exists());
  },

  waitLoadingNoInteractors() {
    cy.expect(sectionPaneJobsTitle.exists());
    cy.expect(logsPaneHeader.exists());
  },

  checkJobSummaryTableExists() {
    cy.xpath("//div[@id= 'job-summary-table']").should('be.visible');
  },

  checkFileUploadData(fileName, date) {
    cy.expect(fileUploadPane.find(HTML(including(fileName))).exists());
    if (date) cy.expect(fileUploadPane.find(HTML(including(date))).exists());
  },
};
