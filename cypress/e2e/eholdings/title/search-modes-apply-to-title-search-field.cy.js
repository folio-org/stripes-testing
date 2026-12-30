import CapabilitySets from '../../../support/dictionary/capabilitySets';
import {
  TITLES_SEARCH_FIELDS,
  TITLES_SEARCH_MODES,
} from '../../../support/fragments/eholdings/eholdingsConstants';
import EHoldingsPackages from '../../../support/fragments/eholdings/eHoldingsPackages';
import EHoldingsPackagesSearch from '../../../support/fragments/eholdings/eHoldingsPackagesSearch';
import EHoldingSearch from '../../../support/fragments/eholdings/eHoldingsSearch';
import EHoldingsTitles from '../../../support/fragments/eholdings/eHoldingsTitles';
import EHoldingsTitlesSearch from '../../../support/fragments/eholdings/eHoldingsTitlesSearch';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix, { getRandomLetters } from '../../../support/utils/stringTools';

describe('eHoldings', () => {
  describe('Titles', () => {
    describe('Titles search', () => {
      // Test data: a custom package with custom titles. Every key word of the titles gets the same
      // random lowercase suffix, so the searches find only the titles of this test
      const randomLetters = getRandomLetters(6);
      const packageName = `AT_C1621453_Package_${getRandomPostfix()}`;
      const titleNames = {
        dogFight: `Dog${randomLetters} Fight`,
        dogFood: `Dog${randomLetters} Food`,
        freightDogs: `Freight${randomLetters} Dogs`,
        hotDogCookbook: `The Hot Dog${randomLetters} Cookbook: 50 Recipes for the World's Best Food`,
        walkingInMySleep: `Walking${randomLetters} in My Sleep${randomLetters}`,
        sleepWalkingMoon: `Sleep${randomLetters} Walking${randomLetters} and Moon${randomLetters} Walking${randomLetters}`,
        amySleepWalking: `Amy's Sleep${randomLetters} Walking${randomLetters} Adventures`,
        sleepWalkingMoonStudy: `Sleep${randomLetters} Walking${randomLetters} and Moon${randomLetters} Walking${randomLetters}: A Medico-Literary Study${randomLetters}`,
        mentalHealth: `Mental Health, Sleep${randomLetters}, and Eating Patterns Among Saudi Adults During Ramadan Fasting – A Cross-Sectional Study${randomLetters}`,
        cognitive: `Cognitive Neuroscience${randomLetters} of Natural${randomLetters} Language Use`,
        journalNatural: `Journal of Natural${randomLetters} Sciences`,
      };
      const startsWithDogF = new RegExp(`^dog${randomLetters} f`, 'i');
      const containsSleepWalkingOrMoon = new RegExp(
        `sleep${randomLetters}|walking${randomLetters}|moon${randomLetters}`,
        'i',
      );
      let user;

      before('Create test data', () => {
        cy.getAdminToken();
        EHoldingsPackages.deleteAllPackagesByNameViaAPI('AT_C1621453_*');
        EHoldingsPackages.createPackageViaAPI({
          data: {
            attributes: { name: packageName, contentType: 'E-Book' },
          },
        }).then(({ data }) => {
          Object.values(titleNames).forEach((titleName) => {
            EHoldingsTitles.createEHoldingTitleVIaApi({ packageId: data.id, titleName });
          });
        });
        cy.createTempUser([]).then((userProperties) => {
          user = userProperties;
          cy.assignCapabilitiesToExistingUser(user.userId, [], [CapabilitySets.uiEholdingsAppView]);
          cy.login(user.username, user.password, {
            path: TopMenu.eholdingsPath,
            waiter: EHoldingsTitlesSearch.waitLoading,
          });
        });
      });

      after('Delete test data', () => {
        cy.getAdminToken();
        EHoldingsPackages.deletePackageViaAPI(packageName);
        Users.deleteViaApi(user.userId);
      });

      it(
        'C1621453 Search modes apply to the Title search field (promin)',
        { tags: ['criticalPath', 'promin', 'C1621453'] },
        () => {
          let containsAllCount;

          // Step 1: Click "Titles" toggle
          EHoldingSearch.switchToTitles();
          EHoldingsPackagesSearch.verifySearchField(TITLES_SEARCH_FIELDS.TITLE);
          EHoldingsPackagesSearch.verifySearchMode(TITLES_SEARCH_MODES.ADVANCED_SEARCH);

          // Step 2: Select "Begins with", search "dog f"
          EHoldingsPackagesSearch.selectSearchMode(TITLES_SEARCH_MODES.BEGINS_WITH);
          EHoldingsTitlesSearch.searchByQueryAndWait(`dog${randomLetters} f`);
          EHoldingsTitlesSearch.verifyTitlesExistInResults([
            titleNames.dogFight,
            titleNames.dogFood,
          ]);
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([
            titleNames.freightDogs,
            titleNames.hotDogCookbook,
          ]);
          EHoldingsTitlesSearch.verifyAllResultTitlesMatch(startsWithDogF);

          // Step 3: Search "freight d"
          EHoldingsTitlesSearch.searchByQueryAndWait(`freight${randomLetters} d`);
          EHoldingsTitlesSearch.verifyTitlesExistInResults([titleNames.freightDogs]);
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([titleNames.dogFight]);

          // Step 4: Search "Dog Cookbook" (a word in the middle or end of a name)
          EHoldingsTitlesSearch.searchByQueryAndWait(`Dog${randomLetters} Cookbook`);
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([titleNames.hotDogCookbook]);

          // Step 5: Select "Contains all", search "walking sleep"
          EHoldingsPackagesSearch.selectSearchMode(TITLES_SEARCH_MODES.CONTAINS_ALL);
          EHoldingsTitlesSearch.searchByQueryAndWait(
            `walking${randomLetters} sleep${randomLetters}`,
          );
          EHoldingsTitlesSearch.verifyTitlesExistInResults([
            titleNames.walkingInMySleep,
            titleNames.sleepWalkingMoon,
            titleNames.amySleepWalking,
            titleNames.sleepWalkingMoonStudy,
          ]);
          EHoldingsTitlesSearch.getRecordCount().then((count) => {
            containsAllCount = count;
          });

          // Step 6: Search "sleep walking moon"
          EHoldingsTitlesSearch.searchByQueryAndWait(
            `sleep${randomLetters} walking${randomLetters} moon${randomLetters}`,
          );
          EHoldingsTitlesSearch.verifyTitlesExistInResults([
            titleNames.sleepWalkingMoon,
            titleNames.sleepWalkingMoonStudy,
          ]);
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([
            titleNames.walkingInMySleep,
            titleNames.amySleepWalking,
          ]);

          // Step 7: Select "Contains any", search "sleep walking moon"
          EHoldingsPackagesSearch.selectSearchMode(TITLES_SEARCH_MODES.CONTAINS_ANY);
          EHoldingsTitlesSearch.searchByQueryAndWait(
            `sleep${randomLetters} walking${randomLetters} moon${randomLetters}`,
          );
          cy.then(() => EHoldingsTitlesSearch.verifyRecordCountGreaterThan(containsAllCount));
          EHoldingsTitlesSearch.verifyAllResultTitlesMatch(containsSleepWalkingOrMoon);

          // Step 8: Select "Exact match", search "Cognitive Neuroscience of Natural Language Use"
          EHoldingsPackagesSearch.selectSearchMode(TITLES_SEARCH_MODES.EXACT_MATCH);
          EHoldingsTitlesSearch.searchByQueryAndWait(titleNames.cognitive);
          EHoldingsTitlesSearch.verifyTitlesExistInResults([titleNames.cognitive]);
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([titleNames.journalNatural]);

          // Step 9: Search "Neuroscience of Natural Language" (part of the name)
          EHoldingsTitlesSearch.searchByQueryAndWait(
            `Neuroscience${randomLetters} of Natural${randomLetters} Language`,
          );
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([
            titleNames.cognitive,
            titleNames.journalNatural,
          ]);

          // Step 10: Select "Exact phrase", search "Neuroscience of Natural Language"
          EHoldingsPackagesSearch.selectSearchMode(TITLES_SEARCH_MODES.EXACT_PHRASE);
          EHoldingsTitlesSearch.searchByQueryAndWait(
            `Neuroscience${randomLetters} of Natural${randomLetters} Language`,
          );
          EHoldingsTitlesSearch.verifyTitlesExistInResults([titleNames.cognitive]);
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([titleNames.journalNatural]);

          // Step 11: Search "of Natural Sciences"
          EHoldingsTitlesSearch.searchByQueryAndWait(`of Natural${randomLetters} Sciences`);
          EHoldingsTitlesSearch.verifyTitlesExistInResults([titleNames.journalNatural]);
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([titleNames.cognitive]);

          // Step 12: Search "Language Natural of Neuroscience" (terms in reverse order)
          EHoldingsTitlesSearch.searchByQueryAndWait(
            `Language Natural${randomLetters} of Neuroscience${randomLetters}`,
          );
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([titleNames.cognitive]);

          // Step 13: Search "Neuroscience Language" (terms not adjacent)
          EHoldingsTitlesSearch.searchByQueryAndWait(`Neuroscience${randomLetters} Language`);
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([titleNames.cognitive]);

          // Step 14: Select "Proximity", search "sleep walking"
          EHoldingsPackagesSearch.selectSearchMode(TITLES_SEARCH_MODES.PROXIMITY);
          EHoldingsTitlesSearch.searchByQueryAndWait(
            `sleep${randomLetters} walking${randomLetters}`,
          );
          EHoldingsTitlesSearch.verifyTitlesExistInResults([titleNames.sleepWalkingMoon]);

          // Step 15: Search "sleep moon"
          EHoldingsTitlesSearch.searchByQueryAndWait(`sleep${randomLetters} moon${randomLetters}`);
          EHoldingsTitlesSearch.verifyTitlesExistInResults([titleNames.sleepWalkingMoon]);

          // Step 16: Search "mental health Sleep Eating"
          EHoldingsTitlesSearch.searchByQueryAndWait(`mental health sleep${randomLetters} eating`);
          EHoldingsTitlesSearch.verifyTitlesExistInResults([titleNames.mentalHealth]);

          // Step 17: Search "sleep study"
          EHoldingsTitlesSearch.searchByQueryAndWait(`sleep${randomLetters} study${randomLetters}`);
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([
            titleNames.mentalHealth,
            titleNames.sleepWalkingMoon,
          ]);
          EHoldingsTitlesSearch.verifyTitlesExistInResults([titleNames.sleepWalkingMoonStudy]);

          // Step 18: Search "walking sleep"
          EHoldingsTitlesSearch.searchByQueryAndWait(
            `walking${randomLetters} sleep${randomLetters}`,
          );
          EHoldingsTitlesSearch.verifyTitlesExistInResults([titleNames.walkingInMySleep]);
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([titleNames.sleepWalkingMoon]);
        },
      );
    });
  });
});
