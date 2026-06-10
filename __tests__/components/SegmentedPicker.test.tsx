import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SegmentedPicker } from '../../components/SegmentedPicker';

type Resolution = 'sd' | 'hd' | '4k';

describe('<SegmentedPicker />', () => {
  const options = [
    { value: 'sd' as Resolution, label: 'SD' },
    { value: 'hd' as Resolution, label: 'HD' },
    { value: '4k' as Resolution, label: '4K' },
  ];

  it('renders all options', () => {
    const { getByText } = render(
      <SegmentedPicker label="Quality" value="hd" options={options} onChange={() => {}} />
    );
    expect(getByText('SD')).toBeTruthy();
    expect(getByText(/HD/)).toBeTruthy();
    expect(getByText('4K')).toBeTruthy();
  });

  it('marks the selected option with check', () => {
    const { getByText } = render(
      <SegmentedPicker label="Quality" value="hd" options={options} onChange={() => {}} />
    );
    // Selected option text includes a check mark
    expect(getByText(/✓ HD/)).toBeTruthy();
  });

  it('calls onChange with the new value on press', () => {
    const onChange = jest.fn();
    const { getByLabelText } = render(
      <SegmentedPicker label="Quality" value="hd" options={options} onChange={onChange} />
    );
    fireEvent.press(getByLabelText('4K'));
    expect(onChange).toHaveBeenCalledWith('4k');
  });

  it('reports selected state via accessibility', () => {
    const { getByLabelText } = render(
      <SegmentedPicker label="Quality" value="hd" options={options} onChange={() => {}} />
    );
    expect(getByLabelText(/HD, selected/)).toBeTruthy();
  });
});
