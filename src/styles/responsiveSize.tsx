import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// Design guideline: iPhone X-sized screen
const guidelineBaseWidth = 375;
const guidelineBaseHeight = 812;

const scale = (size: number) => (width / guidelineBaseWidth) * size;

const verticalScale = (size: number) => (height / guidelineBaseHeight) * size;

const moderateScale = (size: number, factor: number = 0.5) =>
  size + (scale(size) - size) * factor;

const moderateScaleVertical = (size: number, factor: number = 0.5) =>
  size + (verticalScale(size) - size) * factor;

const textScale = (percent: number) => {
  // Taller 18.5:9 screens need slightly smaller scaling
  const ratio = height / width;
  const deviceHeight = height * (ratio > 1.8 ? 0.14 : 0.15);
  return Math.round((percent * deviceHeight) / 100);
};

// Shared breakpoints and page layout, so every screen sizes itself the same way
const isSmallPhone = width < 375;
const isTablet = width >= 768;
const horizontalPadding = moderateScale(isSmallPhone ? 12 : isTablet ? 24 : 16);
const contentMaxWidth = moderateScale(isTablet ? 920 : 640);

export {
  scale,
  verticalScale,
  textScale,
  moderateScale,
  moderateScaleVertical,
  width,
  height,
  isSmallPhone,
  isTablet,
  horizontalPadding,
  contentMaxWidth,
};
