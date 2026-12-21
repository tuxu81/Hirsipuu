Feature: Security and privacy
  Scenario: A player submits an invalid guess
    Given a game is in progress
    When the player submits an invalid guess
    Then the guess is rejected

  Scenario: A player submits unexpected data
    Given a game is in progress
    When the player submits a guess with unexpected data
    Then the guess is rejected

  Scenario: A player uses an invalid game identifier
    When the player tries to guess in a game with an invalid identifier
    Then the request is rejected

  Scenario: A player makes too many requests
    Given a player has made too many requests
    When the player tries another request
    Then the request is rejected

  Scenario: A request comes from an untrusted origin
    When the request comes from an untrusted origin
    Then the request is not allowed
