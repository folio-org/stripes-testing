import CapabilitySets from '../../../support/dictionary/capabilitySets';
import SettingsMenu from '../../../support/fragments/settingsMenu';
import { Addresses } from '../../../support/fragments/settings/tenant/general';
import TenantPane, { TENANTS } from '../../../support/fragments/settings/tenant/tenantPane';
import AddressesConfig from '../../../support/fragments/settings/tenant/addressesConfig';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Settings: Tenant', () => {
  const testData = {
    firstExistingAddress: {},
    secondExistingAddress: {},
    createdAddressName: `AT_C934327_Address_created_${getRandomPostfix()}`,
    createdAddressValue: `AT_C934327_AddressValue_created_${getRandomPostfix()}`,
    updatedAddressName: `AT_C934327_Address_updated_${getRandomPostfix()}`,
    user: {},
  };

  before('Create test data', () => {
    cy.getAdminToken();
    testData.firstExistingAddress = Addresses.generateAddressConfig({
      name: `AT_C934327_Address_first_${getRandomPostfix()}`,
      address: `AT_C934327_AddressValue_first_${getRandomPostfix()}`,
    });
    testData.secondExistingAddress = Addresses.generateAddressConfig({
      name: `AT_C934327_Address_second_${getRandomPostfix()}`,
      address: `AT_C934327_AddressValue_second_${getRandomPostfix()}`,
    });
    Addresses.createAddressViaApi(testData.firstExistingAddress);
    Addresses.createAddressViaApi(testData.secondExistingAddress);

    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;
      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [CapabilitySets.uiTenantSettingsSettingsAddressesManage],
      );
      cy.login(testData.user.username, testData.user.password, {
        path: SettingsMenu.tenantPath,
        waiter: TenantPane.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken().then(() => {
      [
        testData.firstExistingAddress.name,
        testData.secondExistingAddress.name,
        testData.createdAddressName,
        testData.updatedAddressName,
      ].forEach((name) => {
        AddressesConfig.getAddressesViaApi({ query: `name=="${name}"` }).then((addresses) => {
          addresses.forEach((address) => Addresses.deleteAddressViaApi({ id: address.id }));
        });
      });
      Users.deleteViaApi(testData.user.userId);
    });
  });

  it(
    'C934327 Address with a non-unique name cannot be created (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C934327'] },
    () => {
      TenantPane.selectTenant(TENANTS.ADDRESSES);
      Addresses.waitLoading();
      Addresses.verifyAddressInList(testData.firstExistingAddress.name);
      Addresses.verifyAddressInList(testData.secondExistingAddress.name);

      // Step 1: Click "New", enter a non-unique name using only lowercase
      const lowercaseName = testData.firstExistingAddress.name.toLowerCase();
      Addresses.clickNewButton();
      Addresses.fillInAddressName(lowercaseName);
      Addresses.verifyNameFieldValue(lowercaseName);
      Addresses.verifyNameInUseError();
      Addresses.verifySaveButtonDisabled();

      // Step 2: Enter a unique name, fill in "Address", click "Save"
      Addresses.fillInAddressName(testData.createdAddressName);
      Addresses.fillInAddressDetails(testData.createdAddressValue);
      Addresses.saveNewAddress();
      Addresses.verifyAddressInList(testData.createdAddressName);
      Addresses.verifyCalloutForAddressCreationAppears(testData.createdAddressName);

      // Step 3: Edit the created address, enter a non-unique name keeping the same letter case
      Addresses.clickEditButtonForAddress(testData.createdAddressName);
      Addresses.fillInEditAddressName(
        testData.firstExistingAddress.name,
        testData.createdAddressName,
      );
      Addresses.verifyNameFieldValue(testData.firstExistingAddress.name);
      Addresses.verifyNameInUseError();
      Addresses.verifySaveButtonDisabled();

      // Step 4: Click "Cancel"
      Addresses.clickCancelEditButton();
      Addresses.verifyAddressIsNotInEditMode();
      Addresses.verifyAddressInList(testData.createdAddressName);

      // Step 5: Edit the address from preconditions, enter a unique name, clear "Address", save
      Addresses.clickEditButtonForAddress(testData.secondExistingAddress.name);
      Addresses.fillInEditAddressName(testData.updatedAddressName);
      Addresses.clearEditAddressDetails();
      Addresses.clickSaveEditButton();
      Addresses.verifyAddressInList(testData.updatedAddressName);
      Addresses.verifyCalloutForAddressUpdateAppears(testData.updatedAddressName);

      // Step 6: Delete the address created in the previous steps
      Addresses.clickDeleteButtonForAddressValue(testData.createdAddressName);
      Addresses.verifyDeleteModalDisplayed();
      Addresses.clickDeleteButtonInDeleteModal();
      Addresses.verifyDeleteModalIsNotDisplayed();
      Addresses.verifyCalloutForAddressDeletionAppears();
      Addresses.verifyAddressInList(testData.firstExistingAddress.name);
      Addresses.verifyAddressInList(testData.updatedAddressName);
      Addresses.addressRowWithValueIsAbsent(testData.createdAddressName);
    },
  );
});
