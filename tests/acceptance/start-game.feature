Feature: Start a Hangman game
  Scenario: A player starts a new game
    When the player starts a new game
    Then a new game is displayed
    And the word is hidden
    And there is one blank for each letter in the word
