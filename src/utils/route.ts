import BibleScreen from '../components/page/bible';
import HomeScreen from '../components/page/home';
import PhotoDetailScreen from '../components/page/photo';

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
];
