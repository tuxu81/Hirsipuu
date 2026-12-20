Feature: Play independent games in multiple windows
  Scenario: A player starts a game in another window
    Given a game is in progress in one window
    When the player starts a new game in another window
    Then the other window starts a separate game
    And the first game remains unchanged

  Scenario: A player guesses in one window
    Given two independent games are in progress
    When the player guesses a letter in one window
    Then only that game changes
    And the other game remains unchanged
