@home
Feature: Validate the Home Page

  Scenario: Verify the UK site launch successfully
    Given user launches the "UK" website
    Then url title and logo should be displayed

  @test
  Scenario: Verify the homepage elements
    Given user launches the "UK" website
    Then homepage elements should be displayed

  @test1
  Scenario: Verify swipe the main banner in homepage
    Given user launches the "UK" website
    When user swipes the banner
    Then banner should change

  # @pending: some steps below still need calendar / subscription locators and methods
  # that were not in the shared Java files. Remove the tag once they are ported.
  @pending
  Scenario: Verify monthly tab functionality
    Given user launches the "UK" website
    When monthly tab is selected by default
    Then booking fields should be visible

    When user enters pickup location "London Luton Airport (LTN), Airport Way, Luton"
    Then default pickup and drop dates for monthly booking should be displayed
    Then default subscription month should be reflected

    When user updates month pickup dates
    And user updates month drop dates
    And user updates subscription month
    When user enters month pickup date "20" month "March" year "2026" time "9 AM - 12 PM"
#    And user updates month drop date "20" month "April" year "2026" time "9 AM - 12 PM"
#    And user updates subscription month "1"
    Then updated subscription month should be reflected

    Then drop off at same location checkbox should be checked by default
    When user disables drop off at same location
    Then drop off location field should appear

    When user enters valid driver age "28"
    And user searches available cars
    Then car selection page should be displayed

  @pending
  Scenario: Verify daily/weekly tab functionality
    Given user launches the "UK" website
    When dailyweekly tab is selected
    Then booking fields should be visible

    When user enters pickup location "London Luton Airport (LTN), Airport Way, Luton"
    Then default pickup and drop dates for dailyweekly booking should be displayed

    When user updates dailyweekly pickup dates
    And user updates dailyweekly drop dates

    Then drop off at same location checkbox should be checked by default

    When user disables drop off at same location
    Then drop off location field should appear

    When user enters valid driver age "28"
    And user searches available cars
    Then car selection page should be displayed
