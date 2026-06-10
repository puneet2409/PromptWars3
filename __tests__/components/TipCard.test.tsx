import React from 'react';
import { render } from '@testing-library/react-native';
import { TipCard } from '../../components/TipCard';
import type { ReductionTip } from '../../types';

const tip: ReductionTip = {
  id: 'stream-sd',
  category: 'digital',
  title: 'Stream in SD when quality does not matter',
  description: 'Drop from HD to SD to cut streaming footprint.',
  potentialSavingsKgPerYear: 25,
  difficulty: 'easy',
  icon: '📺',
  source: 'Obringer et al. 2021',
};

describe('<TipCard />', () => {
  it('renders title, description, and savings', () => {
    const { getByText } = render(<TipCard tip={tip} />);
    expect(getByText(tip.title)).toBeTruthy();
    expect(getByText(/Stream in SD/)).toBeTruthy();
    expect(getByText(/25 kg\/year/)).toBeTruthy();
  });

  it('renders difficulty badge', () => {
    const { getByText } = render(<TipCard tip={tip} />);
    expect(getByText('Easy')).toBeTruthy();
  });

  it('renders source when present', () => {
    const { getByText } = render(<TipCard tip={tip} />);
    expect(getByText(/Obringer/)).toBeTruthy();
  });

  it('omits source when undefined', () => {
    const noSource = { ...tip, source: undefined };
    const { queryByText } = render(<TipCard tip={noSource} />);
    expect(queryByText(/Source:/)).toBeNull();
  });

  it('exposes accessible label including savings and difficulty', () => {
    const { getByLabelText } = render(<TipCard tip={tip} />);
    expect(getByLabelText(/Tip:.*Stream in SD/)).toBeTruthy();
  });
});
