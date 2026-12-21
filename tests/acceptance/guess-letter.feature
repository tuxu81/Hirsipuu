Feature: Guess a letter
  Scenario: A player guesses a letter in the word
    Given a game is in progress
    When the player guesses a letter that is in the word
    Then that letter is revealed in the word
    And the other letters remain hidden
    And the player sees the guessed letters

  Scenario: A player guesses a letter that is not in the word
    Given a game is in progress
    When the player guesses a letter that is not in the word
    Then the player sees no change to the hidden word
    And the player sees the guessed letters

  Scenario: A player selects a letter that is in the word on the on-screen keyboard
    Given a game is in progress
    When the player selects a letter that is in the word on the on-screen keyboard
    Then that letter is revealed in the word

  Scenario: A player selects a letter that is not in the word on the on-screen keyboard
    Given a game is in progress
    When the player selects a letter that is not in the word on the on-screen keyboard
    Then the player has one fewer guess remaining

  Scenario: A player types a letter that is in the word
    Given a game is in progress
    When the player types a letter that is in the word
    Then that letter is revealed in the word

  Scenario: A player types a letter that is not in the word
    Given a game is in progress
    When the player types a letter that is not in the word
    Then the player has one fewer guess remaining
