import { useEffect, useState } from 'react';

export function useCountUp(target, speed = 10) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const end = Number(target);

    if (isNaN(end)) {
      setValue(0);
      return;
    }

    let current = 0;

    const interval = setInterval(() => {
      current += speed;

      if (current >= end) {
        setValue(end);
        clearInterval(interval);
      } else {
        setValue(current);
      }
    }, 16);
    return () => clearInterval(interval);
  }, [target, speed]);

  return value;
}