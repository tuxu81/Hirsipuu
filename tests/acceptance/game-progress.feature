Feature: View game progress
  Scenario: A player starts a new game
    When the player starts a new game
    Then the player sees six guesses remaining

  Scenario: A player makes an incorrect guess
    Given a game is in progress
    When the player guesses a letter that is not in the word
    Then the player sees five guesses remaining

  Scenario: A player wins the game
    Given a game is in progress
    When the player guesses the last hidden letter
    Then the player sees that they won

  Scenario: A player loses the game
    Given a game is in progress
    When the player makes the sixth incorrect guess
    Then the player sees that they lost
