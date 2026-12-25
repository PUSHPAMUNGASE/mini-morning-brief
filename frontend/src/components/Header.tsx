
import { useState } from "react";

interface HeaderProps {
    selectedDate: string;
    onDateChange: (date: string) => void;
}

function Header({ selectedDate, onDateChange }: HeaderProps) {
    const [date, setDate] = useState(selectedDate);

    const handleDateChange = (value: string) => {
        setDate(value);
        onDateChange(value);
    };

    return (
        <header className="top-header">
            <div>
                <h1>Good morning!</h1>
                <p>Here is your market overview.</p>
            </div>

            <div className="date-display">
                <label htmlFor="market-date">Market Date</label>

                <input
                    id="market-date"
                    type="date"
                    value={date}
                    onChange={(event) =>
                        handleDateChange(event.target.value)
                    }
                />
            </div>
        </header>
    );
}

export default Header;
