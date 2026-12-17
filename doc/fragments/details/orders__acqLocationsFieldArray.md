# `cypress/support/fragments/orders/acqLocationsFieldArray.js`

Encapsulates the acquisition locations field array component within POL forms.
Functions:
- `addLocation(location)` adds a location entry to the field array
- `removeLocation(index)` removes a location entry by index
- `addLocationRow()` add a location row
- `assertEmptyLocationRow({ rowIndex = 0 })` assert the row fields are empty
- `assertLocationOptions(expectedLocations)` assert the open selection list contains exactly the locations (order-insensitive)
- `assertLocationRowCount(rowCount)` assert the number of location rows
- `assertSelectedLocation({ locationName, locationCode, rowIndex = 0 })` assert the selected location in the row
- `closeLocationSelector()` close the open selector by clicking outside, without changing the value
- `fillElectronicLocationQuantity({ value, rowIndex = 0 })` scroll to the row and fill the electronic quantity
- `fillPhysicalLocationQuantity({ value, rowIndex = 0 })` scroll to the row and fill the physical quantity
- `openLocationSelector(rowIndex = 0)` scroll to the row and open its location selector
- `removeLocationRow(rowIndex = 0)` remove the row
- `selectLocation({ locationName, rowIndex = 0 })` open the row selector and pick the location
- `selectLocationFromOpenDropdown(locationName)` filter the open selection list and click the matching option
