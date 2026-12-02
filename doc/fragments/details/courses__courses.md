# `cypress/support/fragments/courses/courses.js`

Encapsulates the Courses main list page and related API helpers (course listings, departments, terms).
Functions:
- `waitLoading()` wait for the courses list page to load
- `verifyExistingCourseIsDisplayed(courseName)` verify a course appears in the list
- `openCoursebyListRow(row)` open a course by its row index
- `openCourseWithExpectedName(courseName)` open a course and verify its name
- `geCourseId()` parse the course id from the current URL (note: real source has this typo'd name, not `getCourseId`)
- `deleteCourseViaAPI(courseId)` delete a course via API
- `createCourseViaAPI(courseBody=defaultCourse)` create a course via API
- `createListingViaAPI(termId)` create a course listing via API
- `retrieveDepartmentsViaAPI()` fetch departments via API
- `retrieveCourseListingViaAPI()` fetch course listings via API
- `retrieveTermsViaAPI()` fetch terms via API
- `retrieveCoursesViaAPI()` fetch courses via API
