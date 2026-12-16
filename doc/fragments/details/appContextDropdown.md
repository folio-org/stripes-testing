# `cypress/support/fragments/appContextDropdown.js`

Encapsulates the app context dropdown menu (keyboard shortcuts, inventory-specific sub-menus, etc.).

Functions:
- `checkAppContextDropdownMenuShown(isShown)` assert the dropdown is visible or hidden
- `toggleAppContextDropdown()` open/close the app context dropdown
- `checkOptionInAppContextDropdownMenu(optionName, isShown, opts)` assert an option exists in the dropdown
- `clickOptionInAppContextDropdownMenu(optionName)` click a menu option
- `verifyKeyboardShortcutsModalShown(isShown)` assert the keyboard shortcuts modal state
- `verifyInventoryDropdownIsShown(isOpen)` assert Inventory-specific sub-dropdown state
- `verifyShortcutsModalContent(shortcutList)` verify keyboard shortcut table content
- `closeShortcutsViaIcon()` close the shortcuts modal via the X icon
