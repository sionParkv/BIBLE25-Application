import BibleScreen from '../components/page/bible';
import ChapterScreen from '../components/page/chapter';
import HomeScreen from '../components/page/home';
import PhotoDetailScreen from '../components/page/photo';
import SettingSrceen from '../components/page/setting';

export const route = [
  {
    name: 'HomeScreen',
    component: HomeScreen,
  },
  {
    name: 'BibleScreen',
    component: BibleScreen,
  },
  {
    name: 'PhotoDetailScreen',
    component: PhotoDetailScreen,
  },
  {
    name: 'ChapterScreen',
    component: ChapterScreen,
  },
  {
    name: 'SettingScreen',
    component: SettingSrceen,
  },
];
