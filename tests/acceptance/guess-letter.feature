Feature: Guess a letter
  Scenario: A player guesses a letter in the word
    Given a game is in progress
    When the player guesses a letter that is in the word
    Then that letter is revealed in the word
    And the other letters remain hidden

  Scenario: A player guesses a letter that is not in the word
    Given a game is in progress
    When the player guesses a letter that is not in the word
    Then the player sees no change to the hidden word
