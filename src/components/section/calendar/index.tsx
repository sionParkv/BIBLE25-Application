import { Actionsheet } from 'native-base';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import AntDesignIcons from 'react-native-vector-icons/AntDesign';
import { memo } from 'react';
import { Dimensions } from 'react-native';

interface Props {
  isOpen: number;
  onClose: (e?: any) => void;
  onChange: (day: string) => void;
}
LocaleConfig.locales['fr'] = {
  monthNames: [
    '1월',
    '2월',
    '3월',
    '4월',
    '5월',
    '6월',
    '7월',
    '8월',
    '9월',
    '10월',
    '11월',
    '12월'
  ],
  monthNamesShort: [
    '1월',
    '2월',
    '3월',
    '4월',
    '5월',
    '6월',
    '7월',
    '8월',
    '9월',
    '10월',
    '11월',
    '12월'
  ],
  dayNames: [
    '일요일',
    '월요일',
    '화요일',
    '수요일',
    '목요일',
    '금요일',
    '토요일'
  ],
  dayNamesShort: ['일', '월', '화', '수', '목', '금', '토'],
  today: "Aujourd'hui"
};
LocaleConfig.defaultLocale = 'fr';

function Calender({ isOpen, onClose, onChange }: Props) {
  const width = Dimensions.get('window').width;
  const open = isOpen === 1 || isOpen === 2;

  return (
    <Actionsheet isOpen={open} onClose={() => onClose(0)}>
      <Actionsheet.Content>
        <Calendar
          style={{ width, height: 500 }}
          onDayPress={(day) => {
            onChange(day.dateString);
            onClose(0);
          }}
          renderArrow={(direction) =>
            direction === 'left' ? (
              <AntDesignIcons name="left" size={30} />
            ) : (
              <AntDesignIcons name="right" size={30} />
            )
          }
          /*  markedDates={{
          [selected]: { selected: true, disableTouchEvent: true },
        }} */
        />
      </Actionsheet.Content>
    </Actionsheet>
  );
}
export default memo(Calender);
