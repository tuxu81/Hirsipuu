Feature: Play again after game over
  Scenario: A player has won the game
    Given the player has won the game
    Then the player cannot guess another letter
    And the player can start a new game

  Scenario: A player has lost the game
    Given the player has lost the game
    Then the player cannot guess another letter
    And the player can start a new game
