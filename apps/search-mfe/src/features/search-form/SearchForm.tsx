import { Box, Flex } from '@asse/ui-design';
import { useSearchFormContext } from './providers/SearchFormProvider';
import { SearchFormRoot } from './components/SearchFormRoot';
import { TripTypeField } from './components/TripTypeField';
import { LocationField } from './components/LocationField';
import { DateField } from './components/DateField';
import { PassengerGroup } from './components/PassengerGroup';
import SearchButton from './components/SearchButton';

export function SearchForm() {
  const { formState } = useSearchFormContext();
  const isRoundTrip = formState.tripType === 'round-trip';

  return (
    <SearchFormRoot>
      <TripTypeField />

      <Flex
        direction="col"
        gap="3"
        className="md:flex-row md:gap-0 md:rounded-lg md:border md:border-border"
      >
        <Flex
          direction="col"
          className="overflow-hidden rounded-lg border border-border md:flex-1 md:flex-row md:overflow-visible md:rounded-none md:border-0 md:border-r md:border-border"
        >
          <Box className="border-b border-border px-4 py-3 md:flex-1 md:border-b-0 md:border-r md:border-border md:px-4 md:py-4">
            <LocationField field="origin" label="Origin" placeholder="From..." />
          </Box>
          <Box className="px-4 py-3 md:flex-1 md:px-4 md:py-4">
            <LocationField field="destination" label="Destination" placeholder="To..." />
          </Box>
        </Flex>

        <Flex gap="3" className="md:gap-0">
          <Box className="flex-1 md:border-r md:border-border md:px-4 md:py-4">
            <DateField field="departDate" label="Departure date" />
          </Box>
          {isRoundTrip && (
            <Box className="flex-1 md:border-r md:border-border md:px-4 md:py-4">
              <DateField field="returnDate" label="Return date" />
            </Box>
          )}
        </Flex>

        <Box className="md:px-4 md:py-4">
          <PassengerGroup />
        </Box>
      </Flex>

      <div className="flex justify-end">
        <SearchButton />
      </div>
    </SearchFormRoot>
  );
}
