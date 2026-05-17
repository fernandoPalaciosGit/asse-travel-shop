# Tech Challenge: Search & Results Architecture

Summary You are acting as the Senior Technical Lead for a greenfield project: the redesign of the main website’s Homepage and Search Results page. You are responsible for defining the architecture and technical implementation of this flow.
Requirements

-----

## Home Page:

- It must display the website's search interface. Users will find input fields to enter search criteria (destination, origin, dates, passengers, etc.) and a button to perform the search.

- Autocomplete: When typing into the destination and origin fields, the user should be presented with 5 suggestions (e.g., typing "MAD" suggests "Madrid" or "Madeira").
Note: The source of these suggestions is an architectural decision you must make: they can be from our backend or retrieved from a third-party API.

- Validation: All fields must be validated. Search is only allowed if all fields are correctly completed.



## Results Page:

- It must display the list of flight options. The raw data is provided by our internal search services. You will need to consume these services to retrieve the results, which include details such as price, departure time, arrival time, and duration.
- The page must allow users to filter and sort these results.

-------
Design the technical solution for this flow. Your focus should be on creating a robust architecture that fulfills the current requirements while remaining flexible enough to accommodate future enhancements from the product team.

