import uuid from 'uuid';
import {
  ACQUISITION_METHOD_NAMES_IN_PROFILE,
  ORDER_STATUSES,
  POL_CREATE_INVENTORY_SETTINGS,
  RECEIVING_PIECE_STATUSES,
} from '../../support/constants';
import permissions from '../../support/dictionary/permissions';
import InventoryInstances from '../../support/fragments/inventory/inventoryInstances';
import BasicOrderLine from '../../support/fragments/orders/basicOrderLine';
import NewOrder from '../../support/fragments/orders/newOrder';
import OrderLines from '../../support/fragments/orders/orderLines';
import Orders from '../../support/fragments/orders/orders';
import Pieces from '../../support/fragments/orders/pieces/pieces';
import NewOrganization from '../../support/fragments/organizations/newOrganization';
import Organizations from '../../support/fragments/organizations/organizations';
import DeletePieceModal from '../../support/fragments/receiving/modals/deletePieceModal';
import EditPieceModal from '../../support/fragments/receiving/modals/editPieceModal';
import Receiving from '../../support/fragments/receiving/receiving';
import ReceivingDetails from '../../support/fragments/receiving/receivingDetails';
import AcquisitionUnits from '../../support/fragments/settings/acquisitionUnits/acquisitionUnits';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import getRandomPostfix from '../../support/utils/stringTools';

describe('Receiving', () => {
  describe('Acquisition units', () => {
    const organization = { ...NewOrganization.defaultUiOrganizations };
    const randomPostfix = getRandomPostfix();
    const instanceTitle = `C436818_Title_${randomPostfix}`;
    const quantity = 2;
    let order;
    let orderLine;
    let user;
    let acquisitionUnit;
    let location;

    before('Create test data', () => {
      cy.getAdminToken();

      acquisitionUnit = AcquisitionUnits.getDefaultAcquisitionUnit({
        protectRead: false,
        protectUpdate: true,
        protectCreate: true,
        protectDelete: false,
      });

      AcquisitionUnits.createAcquisitionUnitViaApi(acquisitionUnit).then((auResponse) => {
        acquisitionUnit.id = auResponse.id;

        cy.createTempUser([
          permissions.uiInventoryViewInstances.gui,
          permissions.uiReceivingViewEditCreate.gui,
          permissions.uiReceivingViewEditDelete.gui,
        ]).then((userProperties) => {
          user = userProperties;

          InventoryInstances.getLocations({ limit: 1 }).then((locations) => {
            location = locations[0];

            Organizations.createOrganizationViaApi(organization).then((orgResponse) => {
              organization.id = orgResponse;

              cy.getDefaultMaterialType().then((materialType) => {
                cy.getAcquisitionMethodsApi({
                  query: `value="${ACQUISITION_METHOD_NAMES_IN_PROFILE.PURCHASE_AT_VENDOR_SYSTEM}"`,
                }).then((acquisitionMethodResponse) => {
                  const orderData = {
                    ...NewOrder.getDefaultOrder({ vendorId: organization.id }),
                    orderType: 'One-Time',
                    approved: true,
                  };

                  Orders.createOrderViaApi(orderData).then((orderResponse) => {
                    order = orderResponse;

                    const orderLineData = {
                      ...BasicOrderLine.defaultOrderLine,
                      id: uuid(),
                      purchaseOrderId: orderResponse.id,
                      titleOrPackage: instanceTitle,
                      checkinItems: false,
                      cost: {
                        listUnitPrice: 100.0,
                        currency: 'USD',
                        discountType: 'percentage',
                        quantityPhysical: quantity,
                        poLineEstimatedPrice: 200.0,
                      },
                      fundDistribution: [],
                      locations: [
                        {
                          locationId: location.id,
                          quantity,
                          quantityPhysical: quantity,
                        },
                      ],
                      acquisitionMethod: acquisitionMethodResponse.body.acquisitionMethods[0].id,
                      physical: {
                        createInventory: POL_CREATE_INVENTORY_SETTINGS.INSTANCE_HOLDING_ITEM,
                        materialType: materialType.id,
                        materialSupplier: organization.id,
                        volumes: [],
                      },
                    };

                    OrderLines.createOrderLineViaApi(orderLineData).then((orderLineResponse) => {
                      orderLine = orderLineResponse;

                      Orders.updateOrderViaApi({
                        ...orderResponse,
                        workflowStatus: ORDER_STATUSES.OPEN,
                      }).then(() => {
                        cy.getAdminToken();
                        cy.wait(3000);

                        // "Send claim" is available only for a piece in "Late" status
                        Receiving.getPiecesViaApi(orderLine.id).then((pieces) => {
                          Pieces.updateOrderPiecesStatusesBatchViaApi({
                            pieceIds: pieces.map(({ id }) => id),
                            receivingStatus: RECEIVING_PIECE_STATUSES.LATE,
                          });
                        });

                        Receiving.getTitleByPoLineIdViaApi(orderLine.id).then((titleData) => {
                          Receiving.updateTitleViaApi({
                            ...titleData,
                            acqUnitIds: [acquisitionUnit.id],
                          }).then(() => {
                            cy.login(user.username, user.password, {
                              path: TopMenu.receivingPath,
                              waiter: Receiving.waitLoading,
                            });
                          });
                        });
                      });
                    });
                  });
                });
              });
            });
          });
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      OrderLines.deleteOrderLineViaApi(orderLine.id);
      Orders.deleteOrderViaApi(order.id);
      Organizations.deleteOrganizationViaApi(organization.id);
      Users.deleteViaApi(user.userId);
      AcquisitionUnits.deleteAcquisitionUnitViaApi(acquisitionUnit.id);
    });

    it(
      'C436818 User NOT included in Acq unit is not able to move a piece having Acq unit in "Claim sent" status (thunderjet)',
      { tags: ['extendedPath', 'thunderjet', 'C436818'] },
      () => {
        Receiving.searchByParameter({ parameter: 'Keyword', value: instanceTitle });
        Receiving.selectFromResultsList(instanceTitle);
        ReceivingDetails.waitLoading();
        ReceivingDetails.verifyExpectedRecordsCount(2);

        ReceivingDetails.expandTitleInformationAccordion();
        ReceivingDetails.verifyAcquisitionUnitInTitleInformation(acquisitionUnit.name, true);

        ReceivingDetails.openEditPieceModal({ row: 0, section: 'Expected' });
        EditPieceModal.waitLoading();

        EditPieceModal.openActionsMenu();
        EditPieceModal.verifyActionsMenuOptionsStates([
          { option: 'Send claim', disabled: true },
          { option: 'Delete', disabled: false },
        ]);

        EditPieceModal.clickDeleteButton({ isLastPiece: false });
        DeletePieceModal.confirmDelete({ pieceDeleted: true });
        ReceivingDetails.waitLoading();
        ReceivingDetails.verifyExpectedRecordsCount(1);
      },
    );
  });
});
