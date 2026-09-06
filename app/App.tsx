import { useState } from 'react';

export function App() {
  const [counter, setCounter] = useState(42);

  const message =
    counter <= 0
      ? 'Hoorraaay! You unlocked the NativeScript clicker achievement!'
      : `${counter} taps left`;

  const onTap = () => {
    setCounter((prev) => prev - 1);
  };

  return (
    <>
      <actionbar title="My App" />
      <stacklayout class="p-20">
        <label text="Tap the button" class="h1 text-center" />
        <button text="TAP" onTap={onTap} class="-primary" />
        <label text={message} class="h2 text-center" textWrap={true} />
      </stacklayout>
    </>
  );
}
