Feature: View the hangman drawing
  Scenario: A player starts a new game
    When the player starts a new game
    Then the player sees an empty gallows

  Scenario: A player guesses an incorrect letter
    Given a game is in progress
    When the player guesses a letter that is not in the word
    Then the player sees one more part of the hangman drawing

  Scenario: A player makes the sixth incorrect guess
    Given a game is in progress
    When the player makes the sixth incorrect guess
    Then the player sees the complete hangman drawing
