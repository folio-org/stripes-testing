const PER_PAGE = 25;

export const fetchAllPages = (getPage, page = 1, collected = []) => {
  return getPage(page, PER_PAGE).then((response) => {
    cy.expect(response.status).to.eq(200);

    const items = response.body.results ?? response.body;
    const all = collected.concat(items);

    if (items.length < PER_PAGE) {
      return all;
    }
    return fetchAllPages(getPage, page + 1, all);
  });
};

export const collectDocFileIds = (records, extraFields = []) => {
  const fileIds = [];

  records.forEach((record) => {
    const docs = record.docs ?? [];
    const supplementaryDocs = record.supplementaryDocs ?? [];
    const extraDocs = extraFields.flatMap((field) => record[field] ?? []);

    // collect all fileUpload IDs
    docs.forEach((doc) => {
      if (doc.fileUpload?.id) fileIds.push(doc.fileUpload.id);
    });
    supplementaryDocs.forEach((supplementaryDoc) => {
      if (supplementaryDoc.fileUpload?.id) fileIds.push(supplementaryDoc.fileUpload.id);
    });
    extraDocs.forEach((extraDoc) => {
      if (extraDoc.fileUpload?.id) fileIds.push(extraDoc.fileUpload.id);
    });
  });

  return fileIds;
};

export const collectAmendmentDocFileIds = (records) => {
  const amendments = records.flatMap((record) => record.amendments ?? []);

  return collectDocFileIds(amendments);
};

// `testContext` must be the mocha `this` of a `function () {}` test body, so a tenant with
// nothing to check is reported as *skipped*, not silently passed.
export const verifyFilesAccessible = (fileIds, getFileRaw, testContext) => {
  if (fileIds.length === 0) {
    cy.log('No docs or supplementaryDocs found — skipping file access checks');
    testContext.skip();
    return;
  }

  const failures = [];

  fileIds.forEach((id) => {
    getFileRaw(id).then((fileResponse) => {
      if (fileResponse.status !== 200) {
        failures.push(`file ${id} returned ${fileResponse.status}`);
      }
    });
  });

  cy.then(() => {
    expect(failures, failures.join('\n')).to.have.length(0);
  });
};
