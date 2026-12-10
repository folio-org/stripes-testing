import { recurse } from 'cypress-recurse';
import DiFailureLog from './diFailureLog';
import { ACCEPTED_DATA_TYPE_NAMES, DEFAULT_JOB_PROFILE_NAMES } from '../../constants';
import SettingsJobProfile from '../settings/dataImport/jobProfiles/jobProfiles';

function uploadDefinitions(keyValue, fileName) {
  return cy.okapiRequest({
    path: 'data-import/uploadDefinitions',
    body: {
      fileDefinitions: [
        {
          uiKey: keyValue,
          size: 2,
          name: fileName,
        },
      ],
    },
    method: 'POST',
    isDefaultSearchParamsRequired: false,
  });
}

function uploadBinaryMarcFile(fileName, uploadDefinitionId, fileId) {
  // convert file content in binary format (it's correct format for import)
  cy.fixture(fileName, 'binary')
    .then((binary) => Cypress.Blob.binaryStringToBlob(binary))
    .then((blob) => {
      cy.wait(1500);
      cy.okapiRequest({
        path: `data-import/uploadDefinitions/${uploadDefinitionId}/files/${fileId}`,
        method: 'POST',
        body: blob,
        isDefaultSearchParamsRequired: false,
        contentTypeHeader: 'application/octet-stream',
      });
    });
}

function uploadDefinitionWithId(uploadDefinitionId) {
  return cy.okapiRequest({
    path: `data-import/uploadDefinitions/${uploadDefinitionId}`,
    isDefaultSearchParamsRequired: false,
  });
}

function processFile(
  uploadDefinitionId,
  fileId,
  sourcePath,
  jobExecutionId,
  uiKeyValue,
  jobProfileId,
  metaJobExecutionId,
  date,
) {
  return cy.okapiRequest({
    path: `data-import/uploadDefinitions/${uploadDefinitionId}/processFiles`,
    method: 'POST',
    body: {
      uploadDefinition: {
        id: uploadDefinitionId,
        metaJobExecutionId,
        status: 'LOADED',
        createDate: date,
        fileDefinitions: [
          {
            id: fileId,
            sourcePath,
            name: 'oneMarcBib.mrc',
            status: 'UPLOADED',
            jobExecutionId,
            uploadDefinitionId,
            createDate: date,
            uploadedDate: date,
            size: 2,
            uiKey: uiKeyValue,
          },
        ],
      },
      jobProfileInfo: {
        id: jobProfileId,
        name: DEFAULT_JOB_PROFILE_NAMES.CREATE_INSTANCE_AND_SRS,
        dataType: ACCEPTED_DATA_TYPE_NAMES.MARC,
      },
    },
    isDefaultSearchParamsRequired: false,
  });
}

function processFileWithSplitFiles(
  uploadDefinitionId,
  uploadDefinition,
  jobProfileId,
  jobProfileName,
) {
  return cy.okapiRequest({
    path: `data-import/uploadDefinitions/${uploadDefinitionId}/processFiles?defaultMapping=false`,
    method: 'POST',
    body: {
      uploadDefinition,
      jobProfileInfo: {
        id: jobProfileId,
        name: jobProfileName,
        dataType: 'MARC',
      },
    },
    isDefaultSearchParamsRequired: false,
  });
}

function getCreatedRecordInfo(jobExecutionId) {
  return cy.okapiRequest({
    path: `metadata-provider/jobLogEntries/${jobExecutionId}`,
    searchParams: { limit: 100 },
    isDefaultSearchParamsRequired: false,
  });
}

function getCreatedRecordInfoWithSplitFiles(jobExecutionId, recordId) {
  return recurse(
    () =>
      cy.okapiRequest({
        path: `metadata-provider/jobLogEntries/${jobExecutionId}/records/${recordId}`,
        searchParams: { limit: 10000 },
        isDefaultSearchParamsRequired: false,
        failOnStatusCode: false,
      }),
    (response) => response.status === 200,
    {
      timeout: 30_000,
      delay: 1_000,
    },
  );
}

function getJobStatus(jobExecutionId) {
  return cy.okapiRequest({
    path: `change-manager/jobExecutions/${jobExecutionId}`,
    isDefaultSearchParamsRequired: false,
  });
}

function getSplitStatus() {
  return cy.okapiRequest({
    path: 'data-import/splitStatus',
    isDefaultSearchParamsRequired: false,
  });
}

function getUploadUrl(fileName) {
  return cy.okapiRequest({
    path: `data-import/uploadUrl?filename=${fileName}`,
    contentTypeHeader: 'application/octet-stream',
    isDefaultSearchParamsRequired: false,
  });
}

function getTag(uploadUrl, file) {
  return cy.request({
    method: 'PUT',
    url: uploadUrl,
    body: file,
    headers: {
      'x-okapi-token': Cypress.env('token'),
      'x-okapi-tenant': Cypress.env('OKAPI_TENANT'),
    },
  });
}

function uploadDefinitionWithAssembleStorageFile(
  uploadDefinitionId,
  fileId,
  s3UploadId,
  s3UploadKey,
  s3Etag,
  blob,
) {
  return cy.okapiRequest({
    path: `data-import/uploadDefinitions/${uploadDefinitionId}/files/${fileId}/assembleStorageFile`,
    body: {
      uploadId: s3UploadId,
      key: s3UploadKey,
      tags: [s3Etag],
      blob,
    },
    method: 'POST',
    isDefaultSearchParamsRequired: false,
  });
}

function getParentJobExecutions() {
  // splitting process creates additional job executions for parent/child
  // so we need to query to get the correct job execution ID COMPOSITE_PARENT
  return cy.okapiRequest({
    path: 'metadata-provider/jobExecutions?limit=100&sortBy=started_date,desc&subordinationTypeNotAny=COMPOSITE_CHILD&subordinationTypeNotAny=PARENT_SINGLE',
    isDefaultSearchParamsRequired: false,
  });
}

function getParentJobExecutionId(sourcePath) {
  function filterResponseBySourcePath(response) {
    const {
      body: { jobExecutions },
    } = response;
    return jobExecutions.find((jobExecution) => {
      return jobExecution.sourcePath === sourcePath;
    });
  }
  return recurse(
    () => getParentJobExecutions(),
    (response) => filterResponseBySourcePath(response) !== undefined,
    {
      timeout: 30_000,
      delay: 1_000,
    },
  ).then((response) => {
    return filterResponseBySourcePath(response).id;
  });
}

function getChildJobExecutionId(jobExecutionId) {
  return recurse(
    () =>
      cy.okapiRequest({
        path: `change-manager/jobExecutions/${jobExecutionId}/children`,
        isDefaultSearchParamsRequired: false,
      }),
    (response) => response.body.jobExecutions.length > 0,
    {
      timeout: 30_000,
      delay: 1_000,
    },
  ).then((response) => {
    return response.body.jobExecutions[0].id;
  });
}

function getRecordSourceId(jobExecutionId) {
  return recurse(
    () =>
      cy.okapiRequest({
        path: `metadata-provider/jobLogEntries/${jobExecutionId}`,
        isDefaultSearchParamsRequired: false,
        searchParams: { limit: 100, query: 'order=asc' },
        failOnStatusCode: false,
      }),
    (response) => response.body?.entries?.length > 0,
    {
      timeout: 30_000,
      delay: 1_000,
    },
  );
}

// The job is finished: successfully or, when the import is expected to end with errors, with errors
function isJobFinished(response, expectErrors) {
  const { status, uiStatus } = response.body;

  return (
    (status === 'COMMITTED' && uiStatus === 'RUNNING_COMPLETE') ||
    (expectErrors && status === 'ERROR')
  );
}

// An import is done in three steps (uploadFileViaApi does all of them): the upload of the file, the
// start of the import and the wait for its end. The steps can be used separately, e.g. to start
// the imports of two users one right after another so they run at the same time. Both kinds of
// the environment are handled: with split files (splitStatus) and without them.
function toRecordInfo(source) {
  return {
    instance: {
      id: source.relatedInstanceInfo.length === 0 ? '' : source.relatedInstanceInfo.idList[0],
      hrid: source.relatedInstanceInfo.length === 0 ? '' : source.relatedInstanceInfo.hridList[0],
    },
    holding: {
      id: source.relatedHoldingsInfo.length === 0 ? '' : source.relatedHoldingsInfo[0].id,
      hrid: source.relatedHoldingsInfo.length === 0 ? '' : source.relatedHoldingsInfo[0].hrid,
    },
    item: {
      id: source.relatedItemInfo.length === 0 ? '' : source.relatedItemInfo[0].id,
      hrid: source.relatedItemInfo.length === 0 ? '' : source.relatedItemInfo[0].hrid,
    },
    authority: {
      id: source.relatedAuthorityInfo.length === 0 ? '' : source.relatedAuthorityInfo.idList[0],
      hrid: source.relatedAuthorityInfo.length === 0 ? '' : source.relatedAuthorityInfo.hridList[0],
    },
  };
}

// Uploads the file, doesn't start the import. Yields the "upload context" for startImportViaApi
function uploadFileOnlyViaApi(filePathName, fileName) {
  DiFailureLog.rememberUpload(fileName);

  return getSplitStatus().then(({ body: { splitStatus } }) => {
    return uploadDefinitions(fileName, fileName).then((response) => {
      const { uploadDefinitionId, id: fileId, jobExecutionId } = response.body.fileDefinitions[0];

      if (!splitStatus) {
        uploadBinaryMarcFile(filePathName, uploadDefinitionId, fileId);
        // need to wait until file will be converted and uploaded
        cy.wait(1500);

        return uploadDefinitionWithId(uploadDefinitionId).then((res) => ({
          isSplit: false,
          uiKeyValue: fileName,
          uploadDefinitionId,
          fileId,
          jobExecutionId,
          sourcePath: res.body.fileDefinitions[0].sourcePath,
          metaJobExecutionId: res.body.metaJobExecutionId,
          date: res.body.createDate,
        }));
      }

      return getUploadUrl(fileName).then((urlResponse) => {
        const { key: s3UploadKey, uploadId: s3UploadId, url: uploadUrl } = urlResponse.body;

        return cy.fixture(filePathName).then((file) => {
          cy.wait(1500);

          return getTag(uploadUrl, file).then((tagResponse) => {
            return uploadDefinitionWithAssembleStorageFile(
              uploadDefinitionId,
              fileId,
              s3UploadId,
              s3UploadKey,
              tagResponse.headers.etag,
            ).then(() => {
              return uploadDefinitionWithId(uploadDefinitionId).then((res) => ({
                isSplit: true,
                uploadDefinitionId,
                uploadDefinition: res.body,
                sourcePath: res.body.fileDefinitions[0].sourcePath,
              }));
            });
          });
        });
      });
    });
  });
}

// Starts the import of an uploaded file with the job profile, doesn't wait for its end.
// Yields the "import" ({ jobExecutionId, isSplit }) for waitForImportCompletedViaApi
function startImportViaApi(uploadContext, profileName) {
  return SettingsJobProfile.getJobProfilesViaApi({ query: `name="${profileName}"` }).then(
    ({ jobProfiles }) => {
      if (!uploadContext.isSplit) {
        processFile(
          uploadContext.uploadDefinitionId,
          uploadContext.fileId,
          uploadContext.sourcePath,
          uploadContext.jobExecutionId,
          uploadContext.uiKeyValue,
          jobProfiles[0].id,
          uploadContext.metaJobExecutionId,
          uploadContext.date,
        );

        return cy.wrap(
          { jobExecutionId: uploadContext.jobExecutionId, isSplit: false },
          { log: false },
        );
      }

      processFileWithSplitFiles(
        uploadContext.uploadDefinitionId,
        uploadContext.uploadDefinition,
        jobProfiles[0].id,
        jobProfiles[0].name,
      );

      // a split file's job to wait for is the parent one
      return getParentJobExecutionId(uploadContext.sourcePath).then((jobExecutionId) => ({
        jobExecutionId,
        isSplit: true,
      }));
    },
  );
}

// Waits for the end of the import started by startImportViaApi.
// Yields the info about the created records (the same as uploadFileViaApi)
function waitForImportCompletedViaApi({ jobExecutionId, isSplit }, { expectErrors = false } = {}) {
  recurse(
    () => getJobStatus(jobExecutionId),
    (resp) => isJobFinished(resp, expectErrors),
    {
      timeout: 3 * 60_000,
      delay: 5 * 1_000,
    },
  );

  if (!isSplit) {
    return getCreatedRecordInfo(jobExecutionId).then(({ body }) => body.entries.map(toRecordInfo));
  }

  return getChildJobExecutionId(jobExecutionId).then((childJobExecutionId) => {
    return getRecordSourceId(childJobExecutionId).then(({ body }) => {
      const infos = [];

      return Promise.all(
        body.entries.map((record) => {
          return getCreatedRecordInfoWithSplitFiles(
            childJobExecutionId,
            record.incomingRecordId || record.sourceRecordId,
          ).then((recordResponse) => {
            infos.push(toRecordInfo(recordResponse.body));
          });
        }),
      ).then(() => infos);
    });
  });
}

export const DataImportAPI = {
  uploadFileOnlyViaApi,
  startImportViaApi,
  waitForImportCompletedViaApi,
  getSplitStatus,

  // expectErrors: true - an import which ends with errors ("Completed with errors") is waited for.
  // Yields the info about the created records
  uploadFileViaApi: (filePathName, fileName, profileName, { expectErrors = false } = {}) => {
    return uploadFileOnlyViaApi(filePathName, fileName).then((uploadContext) => {
      return startImportViaApi(uploadContext, profileName).then((startedImport) => {
        return waitForImportCompletedViaApi(startedImport, { expectErrors });
      });
    });
  },

  /**
   * Uploads multiple files via API and collects IDs of created records.
   *
   * @param {Array|Object} files - An array of file objects or a single file object.
   * Each file object should have the following properties:
   *   - marc: The path of the file to be uploaded.
   *   - fileName: The name given to the file.
   *   - jobProfileToRun: The name of the profile to be used for the upload taken from DEFAULT_JOB_PROFILE_NAMES
   *   - propertyName: The type of record (e.g., 'instance', 'authority', 'holdings', 'item') that the file represents.
   *
   * @returns {Promise} - A promise that resolves with an object containing arrays of IDs for each type of created record:
   *   - createdInstanceIDs: Array of created instance record IDs.
   *   - createdAuthorityIDs: Array of created authority record IDs.
   *   - createdHoldingIDs: Array of created holdings record IDs.
   *   - createdItemIDs: Array of created item record IDs.
   */

  uploadFilesViaApi(files) {
    let filesList;
    if (!Array.isArray(files)) filesList = [files];
    else filesList = files;
    const ids = {
      createdInstanceIDs: [],
      createdAuthorityIDs: [],
      createdHoldingIDs: [],
      createdItemIDs: [],
    };
    filesList.forEach((file) => {
      this.uploadFileViaApi(file.marc, file.fileName, file.jobProfileToRun).then((response) => {
        response.forEach((record) => {
          switch (file.propertyName) {
            case 'instance':
              ids.createdInstanceIDs.push(record[file.propertyName].id);
              break;
            case 'authority':
              ids.createdAuthorityIDs.push(record[file.propertyName].id);
              break;
            case 'holdings':
              ids.createdHoldingIDs.push(record[file.propertyName].id);
              break;
            case 'item':
              ids.createdItemIDs.push(record[file.propertyName].id);
              break;
            default:
              throw new Error(`Unknown file type: ${file.propertyName}`);
          }
        });
      });
    });
    return cy.wrap(ids);
  },
};
