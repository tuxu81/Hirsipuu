Feature: Finish a Hangman game
  Scenario: A player guesses an incorrect letter
    Given a game is in progress
    When the player guesses a letter that is not in the word
    Then the player has five guesses remaining

  Scenario: A player repeats a guessed letter
    Given a game is in progress
    When the player guesses the same letter again
    Then the player keeps the same number of remaining guesses

  Scenario: A player makes the last allowed incorrect guess
    Given a game is in progress
    When the player makes the sixth incorrect guess
    Then the game is over
    And the player loses the game
    And the player sees the word

  Scenario: A player reveals the last hidden letter
    Given a game is in progress
    When the player guesses the last hidden letter
    Then the player wins the game
    And the whole word is revealed
