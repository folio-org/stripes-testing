import AcquisitionUnits from '../fragments/settings/acquisitionUnits/acquisitionUnits';

// Shared ExecutionFlowManager fixtures for acquisition units. Cleanup is registered as soon as the
// entity is stored, so it runs in reverse dependency order: memberships first, then units.
export function createAcquisitionUnit(flow, key, protectRead) {
  const unit = AcquisitionUnits.getDefaultAcquisitionUnit({ protectRead });
  flow.set(key, unit, () => AcquisitionUnits.deleteAcquisitionUnitViaApi(unit.id, false));
  return AcquisitionUnits.createAcquisitionUnitViaApi(unit);
}

export function assignUserToAcquisitionUnit(flow, key, userId, unitKey) {
  return AcquisitionUnits.assignUserViaApi(userId, flow.get(unitKey).id).then((id) =>
    flow.set(key, id, () => AcquisitionUnits.unAssignUserViaApi(id)),
  );
}
