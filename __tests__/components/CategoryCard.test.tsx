import React from 'react';
import { render } from '@testing-library/react-native';
import { CategoryCard } from '../../components/CategoryCard';

describe('<CategoryCard />', () => {
  it('renders label and formatted value', () => {
    const { getByText } = render(
      <CategoryCard label="Transport" icon="🚗" kgCO2={1500} share={0.5} accent="#FBBF24" />
    );
    expect(getByText('Transport')).toBeTruthy();
    expect(getByText('1.5 t')).toBeTruthy();
    expect(getByText('50%')).toBeTruthy();
  });

  it('does not render share when undefined', () => {
    const { queryByText } = render(
      <CategoryCard label="Diet" icon="🍽️" kgCO2={100} accent="#4ADE80" />
    );
    expect(queryByText('%')).toBeNull();
  });

  it('exposes accessible label combining category and value', () => {
    const { getByLabelText } = render(
      <CategoryCard label="Diet" icon="🍽️" kgCO2={1234} share={0.4} accent="#4ADE80" />
    );
    expect(getByLabelText(/Diet/)).toBeTruthy();
  });

  it('formats small values in grams', () => {
    const { getByText } = render(
      <CategoryCard label="Digital" icon="📱" kgCO2={0.5} accent="#60A5FA" />
    );
    expect(getByText('500 g')).toBeTruthy();
  });
});
