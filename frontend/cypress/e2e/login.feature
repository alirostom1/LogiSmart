Feature: User Login

  Scenario: Successful login
    Given I am on the login page
    When I enter "manager@logismart.com" in the email field
    And I enter "manager123" in the password field
    And I click the login button
    Then I should see the dashboard
  Scenario: Failed login with invalid credentials
    Given I am on the login page
    When I enter "wrong@example.com" in the email field
    And I enter "wrongpassword" in the password field
    And I click the login button
    Then I should see an error message "Invalid credentials"