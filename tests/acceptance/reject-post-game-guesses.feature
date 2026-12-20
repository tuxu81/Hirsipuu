Feature: Reject guesses after game over
  Scenario: A player guesses after winning
    Given the player has won the game
    When the player guesses another letter
    Then the guess is rejected
    And the game remains won

  Scenario: A player guesses after losing
    Given the player has lost the game
    When the player guesses another letter
    Then the guess is rejected
    And the game remains lost
