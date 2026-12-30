import CapabilitySets from '../../../support/dictionary/capabilitySets';
import EHoldingsPackages from '../../../support/fragments/eholdings/eHoldingsPackages';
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
      const packageName = `AT_C1621467_Package_${getRandomPostfix()}`;
      const titleNames = {
        academicSearchIndex: `Academic${randomLetters} Search Index`,
        cognitive: `Cognitive${randomLetters} Neuroscience${randomLetters} of Natural${randomLetters} Language Use`,
        journalNatural: `Journal${randomLetters} of Natural${randomLetters} Sciences`,
        teenPoetry: `Teen${randomLetters} to Teen${randomLetters}: Poetry to Remember`,
        teenGirls: `Teen${randomLetters} to Teen${randomLetters}: 365 Daily Devotions by Teen${randomLetters} Girls for Teen${randomLetters} Girls`,
        teenGuys: `Teen${randomLetters} to Teen${randomLetters}: 365 Daily Devotions by Teen${randomLetters} Guys for Teen${randomLetters} Guys`,
        aTeen: `A Teen${randomLetters}`,
      };
      let user;

      before('Create test data', () => {
        cy.getAdminToken();
        EHoldingsPackages.deleteAllPackagesByNameViaAPI('AT_C1621467_*');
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
          // Precondition: "Titles" tab is selected
          EHoldingSearch.switchToTitles();
        });
      });

      after('Delete test data', () => {
        cy.getAdminToken();
        EHoldingsPackages.deletePackageViaAPI(packageName);
        Users.deleteViaApi(user.userId);
      });

      it(
        'C1621467 Advanced search mode supports Boolean operators, quoted phrase and wildcard searching for titles (promin)',
        { tags: ['criticalPath', 'promin', 'C1621467'] },
        () => {
          // Step 1: Search "Neuroscience AND Natural"
          EHoldingsTitlesSearch.searchByQueryAndWait(
            `neuroscience${randomLetters} AND natural${randomLetters}`,
          );
          EHoldingsTitlesSearch.verifyTitlesExistInResults([titleNames.cognitive]);
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([titleNames.journalNatural]);

          // Step 2: Search "Natural NOT Neuroscience"
          EHoldingsTitlesSearch.searchByQueryAndWait(
            `natural${randomLetters} NOT neuroscience${randomLetters}`,
          );
          EHoldingsTitlesSearch.verifyTitlesExistInResults([titleNames.journalNatural]);
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([titleNames.cognitive]);

          // Step 3: Search "(Journal OR Cognitive) AND Natural"
          EHoldingsTitlesSearch.searchByQueryAndWait(
            `(journal${randomLetters} OR cognitive${randomLetters}) AND natural${randomLetters}`,
          );
          EHoldingsTitlesSearch.verifyTitlesExistInResults([
            titleNames.cognitive,
            titleNames.journalNatural,
          ]);

          // Step 4: Search "academic search" AND index
          EHoldingsTitlesSearch.searchByQueryAndWait(`"academic${randomLetters} search" AND index`);
          EHoldingsTitlesSearch.verifyTitlesExistInResults([titleNames.academicSearchIndex]);

          // Step 5: Search "Neuroscience of Natural Language" AND Cognitive
          EHoldingsTitlesSearch.searchByQueryAndWait(
            `"neuroscience${randomLetters} of natural${randomLetters} language" AND cognitive${randomLetters}`,
          );
          EHoldingsTitlesSearch.verifyTitlesExistInResults([titleNames.cognitive]);
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([titleNames.journalNatural]);

          // Step 6: Search "Language Natural of Neuroscience" (quoted, terms in reverse order)
          EHoldingsTitlesSearch.searchByQueryAndWait(
            `"language natural${randomLetters} of neuroscience${randomLetters}"`,
          );
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([titleNames.cognitive]);

          // Step 7: Search "Teen to Teen: Poetry to Remember"
          EHoldingsTitlesSearch.searchByQueryAndWait(
            `"teen${randomLetters} to teen${randomLetters}: poetry to remember"`,
          );
          EHoldingsTitlesSearch.verifyTitlesExistInResults([titleNames.teenPoetry]);
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([
            titleNames.teenGirls,
            titleNames.aTeen,
          ]);

          // Step 8: Search Teen: 365 Daily Devot* (not quoted)
          EHoldingsTitlesSearch.searchByQueryAndWait(`teen${randomLetters}: 365 daily devot*`);
          EHoldingsTitlesSearch.verifyTitlesExistInResults([
            titleNames.teenGirls,
            titleNames.teenGuys,
          ]);
          EHoldingsTitlesSearch.verifyTitlesAbsentInResults([titleNames.teenPoetry]);
        },
      );
    });
  });
});
