import React, { useState, useEffect } from 'react';
import { FaPlus, FaMinus } from 'react-icons/fa';

const CartQtyForm = ({ initialQty = 1, minQty = 1, maxQty = 99, onChange }) => {
  const [qty, setQty] = useState(initialQty);

  // Sync with parent component when initialQty changes
  useEffect(() => {
    setQty(initialQty);
  }, [initialQty]);

  const handleIncrease = () => {
    if (qty < maxQty) {
      const newQty = qty + 1;
      setQty(newQty);
      if (onChange) onChange(newQty);
    }
  };

  const handleDecrease = () => {
    if (qty > minQty) {
      const newQty = qty - 1;
      setQty(newQty);
      if (onChange) onChange(newQty);
    }
  };
  
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px',border: '1px solid #ccc', borderRadius: '4px', padding: '2px 5px', width: 'fit-content' }}>
        <FaMinus
          onClick={qty > minQty ? handleDecrease : undefined}
          style={{
            fontSize: '10px',           // smaller size
            color: qty > minQty ? '#888' : '#ddd', // lighter color
            cursor: qty > minQty ? 'pointer' : 'not-allowed',
            transition: 'color 0.2s',
          }}
          aria-label="Decrease quantity"
          tabIndex={qty > minQty ? 0 : -1}
          role="button"
        />
        <span style={{ fontSize: '12px', color: '#333' }}>{qty}</span>
        <FaPlus
          onClick={qty < maxQty ? handleIncrease : undefined}
          style={{
            fontSize: '10px',           // smaller size
            color: qty < maxQty ? '#888' : '#ddd', // correct color logic
            cursor: qty < maxQty ? 'pointer' : 'not-allowed',
            transition: 'color 0.2s',
          }}
          aria-label="Increase quantity"
          tabIndex={qty < maxQty ? 0 : -1}
          role="button"
        />
      </div>
    );
  };

export default CartQtyForm;