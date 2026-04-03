export interface Config {
  login: {
    email: string;
    password: string;
  };
  search: {
    from: string;
    to: string;
    date: string;
  };
  train: {
    departureTime: string;
  };
  passenger: {
    cpCardNumber: string;
    citizenCardNumber: string;
  };
}

function getConfig(): Config {
  return {
    login: {
      email: process.env.EMAIL || "",
      password: process.env.PASSWORD || "",
    },
    search: {
      from: process.env.FROM || "",
      to: process.env.TO || "",
      date: process.env.DATE || "",
    },
    train: {
      departureTime: process.env.DEPARTURE_TIME || "",
    },
    passenger: {
      cpCardNumber: process.env.CP_CARD_NUMBER || "",
      citizenCardNumber: process.env.CITIZEN_CARD_NUMBER || "",
    },
  };
}

export const config = getConfig();
