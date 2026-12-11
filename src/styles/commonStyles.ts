import { StyleSheet } from 'react-native';

import {
  moderateScale,
  moderateScaleVertical,
  textScale,
} from '@/styles/responsiveSize';

export const commonStyles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  pageContainer: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
  },
  centeredContainer: {
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    borderWidth: 1,
    borderRadius: moderateScale(14),
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScaleVertical(16),
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: moderateScale(8),
  },
  sectionHeading: {
    fontSize: textScale(15),
    fontWeight: '700',
  },
  primaryButton: {
    borderRadius: moderateScale(10),
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScaleVertical(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: textScale(13),
    fontWeight: '700',
  },
});
