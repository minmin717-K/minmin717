import { StoryItem } from '../types/story';
import cherryBlossomImg from '../assets/images/memory_cherry_blossom_1797331069635.jpg';
import cafeLatteImg from '../assets/images/memory_cafe_latte_1797331069351.jpg';
import jejuOceanImg from '../assets/images/memory_jeju_ocean_1797331070621.jpg';
import autumnParkImg from '../assets/images/memory_autumn_park_1797331071624.jpg';
import winterWindowImg from '../assets/images/memory_winter_window_1797331071639.jpg';
import picnicSunsetImg from '../assets/images/memory_picnic_sunset_1797331072151.jpg';

const SAMPLE_IMAGE_MAP: Record<string, string> = {
  'sample:cherry_blossom': cherryBlossomImg,
  'sample:cafe_latte': cafeLatteImg,
  'sample:jeju_ocean': jejuOceanImg,
  'sample:autumn_park': autumnParkImg,
  'sample:winter_window': winterWindowImg,
  'sample:picnic_sunset': picnicSunsetImg,
  '/src/assets/images/memory_cherry_blossom_1797331069635.jpg': cherryBlossomImg,
  '/src/assets/images/memory_cafe_latte_1797331069351.jpg': cafeLatteImg,
  '/src/assets/images/memory_jeju_ocean_1797331070621.jpg': jejuOceanImg,
  '/src/assets/images/memory_autumn_park_1797331071624.jpg': autumnParkImg,
  '/src/assets/images/memory_winter_window_1797331071639.jpg': winterWindowImg,
  '/src/assets/images/memory_picnic_sunset_1797331072151.jpg': picnicSunsetImg,
};

export function resolvePhotoUrl(src: string): string {
  return SAMPLE_IMAGE_MAP[src] ?? src;
}

export const SAMPLE_STORIES: StoryItem[] = [
  {
    id: 'sample-2016-04-09',
    date: '2016-04-09',
    location: '여의도 윤중로',
    content:
      '봄바람에 벚꽃 잎이 눈처럼 흩날리던 토요일 오후. 강변 따라 천천히 걸으면서 사진도 찍고, 따뜻한 아메리카노 한 잔 들고 한참을 벤치에 앉아 있었다. 올해 봄도 참 예쁘게 지나간다.',
    photos: ['sample:cherry_blossom'],
    createdAt: '2016-04-09T15:20:00.000Z',
  },
  {
    id: 'sample-2016-10-22',
    date: '2016-10-22',
    location: '서울숲 은행나무길',
    content:
      '바닥까지 온통 노랗게 물든 가을 오후. 발밑에서 바스락거리는 낙엽 소리가 좋아서 일부러 조금 느리게 걸었다. 해 질 무렵 나무 사이로 들어오는 햇살이 정말 포근했던 날.',
    photos: ['sample:autumn_park'],
    createdAt: '2016-10-22T17:10:00.000Z',
  },
  {
    id: 'sample-2017-03-18',
    date: '2017-03-18',
    location: '연남동 작은 카페',
    content:
      '오랜만에 만난 친구와 햇살 잘 드는 창가 자리에서 달콤한 딸기 쇼트케이크랑 라떼 한 잔. 별일 없는 수다인데도 한참 웃고 나니 마음이 한결 가벼워졌다.',
    photos: ['sample:cafe_latte'],
    createdAt: '2017-03-18T14:40:00.000Z',
  },
  {
    id: 'sample-2017-08-12',
    date: '2017-08-12',
    location: '제주 월정리 해변',
    content:
      '에메랄드빛 바다와 까만 현무암이 어우러진 제주 아침. 파도 소리 들으면서 해안도로를 걷다 보니 복잡한 생각들이 하나씩 사라지는 기분이다. 내년에 또 오고 싶다.',
    photos: ['sample:jeju_ocean'],
    createdAt: '2017-08-12T10:15:00.000Z',
  },
  {
    id: 'sample-2018-05-26',
    date: '2018-05-26',
    location: '한강 공원',
    content:
      '노을 지는 시간에 맞춰 돗자리 펴고 소소한 피크닉! 필름 카메라에 오늘 하늘 색깔을 고스란히 담아보았다. 바람도 선선하고 모든 게 적당했던 주말.',
    photos: ['sample:picnic_sunset'],
    createdAt: '2018-05-26T18:30:00.000Z',
  },
  {
    id: 'sample-2018-12-14',
    date: '2018-12-14',
    location: '우리 집 책상',
    content:
      '창밖에는 첫눈이 소복하게 쌓이고, 방 안에는 따뜻한 차 한 잔과 말린 귤껍질 향기가 가득한 오후. 다이어리에 올 한 해 고마웠던 일들을 천천히 적어 내려갔다.',
    photos: ['sample:winter_window'],
    createdAt: '2018-12-14T16:05:00.000Z',
  },
  {
    id: 'sample-2020-04-05',
    date: '2020-04-05',
    location: '동네 산책로',
    content:
      '마스크를 쓰고 조용히 걸었던 봄날. 사람은 적어도 벚꽃은 어김없이 만개해서 작은 위로를 건네주었다. 내년 봄엔 다 같이 웃으면서 꽃구경할 수 있기를.',
    photos: ['sample:cherry_blossom'],
    createdAt: '2020-04-05T11:20:00.000Z',
  },
  {
    id: 'sample-2020-11-08',
    date: '2020-11-08',
    location: '조용한 오후',
    content:
      '사진 한 장 없이 글로만 남기는 짧은 메모. 오늘 저녁엔 오랜만에 된장찌개를 보글보글 끓여 먹었다. 소소하지만 확실하게 따뜻한 하루의 끝.',
    photos: [],
    createdAt: '2020-11-08T20:10:00.000Z',
  },
  {
    id: 'sample-2022-07-19',
    date: '2022-07-19',
    location: '제주 협재 근처',
    content:
      '여름휴가로 다시 찾은 제주 바다. 해 질 무렵 구름에 분홍빛이 물들 때 바닷물이 반짝이던 순간을 아직도 잊을 수 없다.',
    photos: ['sample:jeju_ocean', 'sample:picnic_sunset'],
    createdAt: '2022-07-19T19:05:00.000Z',
  },
  {
    id: 'sample-2024-05-04',
    date: '2024-05-04',
    location: '주말 브런치 카페',
    content:
      '오후 햇살이 나무 테이블 위로 길게 드리운 시간. 달달한 케이크 한 입에 피로가 스르르 녹았다. 자주 오고 싶은 동네 단골 카페 발견.',
    photos: ['sample:cafe_latte'],
    createdAt: '2024-05-04T13:45:00.000Z',
  },
];
