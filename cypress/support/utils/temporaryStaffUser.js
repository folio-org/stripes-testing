import Users from '../fragments/users/users';
import { HTTP_STATUS } from '../constants/http-status';

const STAFF_LOOKUP_LIMIT = 2;
const REMOVAL_STATUSES = [HTTP_STATUS.OK, HTTP_STATUS.NO_CONTENT, HTTP_STATUS.NOT_FOUND];

// Create one fixture per user and call cleanup from the suite's teardown hook.
export default function temporaryStaffUser({
  capabilities = [],
  capabilitySets = [],
  emailDomain,
} = {}) {
  const userModel = Users.generateUserModel();
  if (emailDomain) userModel.personal.email = `${userModel.username}@${emailDomain}`;
  // The username is known even if provisioning fails after creating the record.
  const userSearch = { query: `username=="${userModel.username}"`, limit: STAFF_LOOKUP_LIMIT };

  return {
    create() {
      return cy
        .createTempUserParameterized(userModel)
        .then((user) =>
          cy
            .assignCapabilitiesToExistingUser(user.userId, capabilities, capabilitySets)
            .then(() => user),
        );
    },

    cleanup() {
      return cy
        .getAdminToken()
        .then(() => Users.getUsers(userSearch))
        .then((users) => {
          const user = users.find(({ username }) => username === userModel.username);
          if (!user) return;

          return Users.deleteViaApi(user.id)
            .then((status) => {
              expect(status, 'temporary user cleanup').to.be.oneOf(REMOVAL_STATUSES);
              return Users.getUsers(userSearch);
            })
            .then((remainingUsers) => {
              expect(remainingUsers, 'temporary user lookup after deletion').to.have.lengthOf(0);
            });
        });
    },
  };
}
