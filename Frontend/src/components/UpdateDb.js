import React, { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import ActivityCard from "./ActivityCard";
import translations from "./translations";

const fetchData = async (username) => {
  const response = await fetch(
    `http://localhost:3001/api/activity?user=${username}`,
  );

  if (!response.ok) {
    throw new Error("Network response was not ok");
  }

  return response.json();
};

const createTenis = async (newTenis) => {
  const response = await fetch("/api/activity", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(newTenis),
  });
  if (!response.ok) {
    throw new Error("Failed to create activity");
  }
  return response.json();
};
// const deleteTenis = async (id) => {
//   const response = await fetch(`/api/activity/${id}`, {
//     method: "DELETE",
//   });
// };
const deleteTenis = async ({ id, username }) => {
  const response = await fetch(`/api/activity/${id}?user=${username}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete activity");
  }
};
const deleteAllData = async (username) => {
  const response = await fetch(
    `/api/activity?user=${encodeURIComponent(username)}`,
    {
      method: "DELETE",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to delete all records");
  }

  return response.json();
};
const UpdateDb = ({
  selectedSport,
  activityTime,
  totalCalories,
  totalCalorieCost,
  travelTime,
  price,
  storedDistanceInKm,
  kindOfTransport,
  click,
  date,
  ifPlaned,
  planned,
  past,
  all,
  username,
  storedDataFuture,
  storedDataPast,
  language,
}) => {
  const [sortByCost, setSortByCost] = useState(false);
  useEffect(() => {}, [past, planned]);
  const [sortBySport, setSortBySport] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["activityData", username],
    queryFn: () => fetchData(username),
  });

  const createTenisMutation = useMutation({
    mutationFn: createTenis,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["activityData", username],
      });
    },
  });
  const deleteTenisMutation = useMutation({
    mutationFn: deleteTenis,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["activityData", username],
      });
    },
  });
  const deleteTAllMutation = useMutation({
    mutationFn: deleteAllData,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["activityData", username],
      });
    },
  });
  const handleCreateActivity = async () => {
    try {
      await createTenisMutation.mutateAsync({
        Date: new Date(),
        Name: `${selectedSport}`,
        Time: activityTime,
        ActivityCost: price,
        Transport: kindOfTransport,
        Calories: totalCalories,
        CalorieCost: totalCalorieCost,
        User: username,
      });
    } catch (error) {
      console.error("Error creating activity:", error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTenisMutation.mutateAsync({
        id,
        username,
      });
    } catch (error) {
      console.error("Error deleting tenis:", error);
    }
  };

  const handleDeleteAll = async () => {
    try {
      await deleteAllData(username);

      queryClient.invalidateQueries({
        queryKey: ["activityData", username],
      });
    } catch (error) {
      console.error("Error deleting all records:", error);
    }
  };
  const handleUpdate = () => {
    queryClient.invalidateQueries({
      queryKey: ["activityData", username],
    });
  };

  let isBefore = false;
  let isAfter = false;

  const hour = date?.getHours();
  const minutes = date?.getMinutes();
  const days = date?.getDate();
  const month = date?.getMonth() + 1;
  const year = date?.getFullYear();

  const formattedDate = `${hour}:${minutes} ${days}/${month}/${year}`;

  console.log(past, planned, "past/planned");

  const now = new Date();
  if (
    date?.getFullYear() < now.getFullYear() ||
    (date?.getFullYear() === now.getFullYear() &&
      date?.getMonth() < now.getMonth()) ||
    (date?.getFullYear() === now.getFullYear() &&
      date?.getMonth() === now.getMonth() &&
      date?.getDate() < now.getDate()) ||
    (date?.getFullYear() === now.getFullYear() &&
      date?.getMonth() === now.getMonth() &&
      date?.getDate() === now.getDate() &&
      date?.getHours() < now.getHours()) ||
    (date?.getFullYear() === now.getFullYear() &&
      date?.getMonth() === now.getMonth() &&
      date?.getDate() === now.getDate() &&
      date?.getHours() === now.getHours() &&
      date?.getMinutes() < now.getMinutes())
  ) {
    isBefore = true;
    console.log("Wybrana data jest wcześniejsza od dzisiejszej daty.");
  } else {
    isAfter = true;
    console.log("Wybrana data nie jest wcześniejsza od dzisiejszej daty.");
  }
  console.log(new Date(date) < new Date(), "isAfter");
  // Dane do sortowania

  // Funkcja do sortowania danych po dacie

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  const parseDateFromString = (dateString) => {
    console.log("parseDateFromString dostało:", dateString);

    if (!dateString) {
      console.log("!!! BRAK DATE !!!");
      return new Date(0);
    }

    const [time, date] = dateString.split(" ");

    if (!time || !date) {
      console.log("!!! ZŁY FORMAT DATY !!!", dateString);
      return new Date(0);
    }

    const [hour, minute] = time.split(":");
    const [day, month, year] = date.split("/");

    return new Date(year, month - 1, day, hour, minute);
  };

  const sortedData = data.sort((a, b) => {
    const dateA = parseDateFromString(a.Date);
    const dateB = parseDateFromString(b.Date);

    return dateA - dateB;
  });

  const futureData = storedDataFuture.filter(
    (a) => parseDateFromString(a.Date) > new Date(),
  );

  const pastData = storedDataPast.filter(
    (a) => parseDateFromString(a.Date) < new Date(),
  );
  // Wyświetl posortowane dane
  let displayData;

  const userData = sortedData;

  if (sortByCost) {
    displayData = [...userData].sort((a, b) => a.CalorieCost - b.CalorieCost);
  }
  if (sortBySport) {
    displayData= [...userData].sort((a, b) => a.Name.localeCompare(b.Name));
  } else {
    displayData = userData;
  }

  const today = new Date();

  return (
    <div className="data-from-db">
      <div className="activity-list">
        <button onClick={() => setSortByCost(!sortByCost)}>
          {sortByCost
            ? translations[language].sortRestore
            : translations[language].sortByProfitability}
        </button>
        <button onClick={() => setSortBySport(!sortBySport)}>
          {sortBySport ? "Przywróć kolejność" : "Sortuj według sportu"}
        </button>
      </div>

      <ul>
        {planned && <>{translations[language].futureActivities}</>}

        {planned && (
          <div className="activity-list">
            {futureData.map((activity) => (
              <ActivityCard
                key={activity._id}
                activity={activity}
                onDelete={handleDelete}
                language={language}
              />
            ))}
          </div>
        )}
      </ul>

      <ul>
        {past && <>{translations[language].pastActivities}</>}

        {past && (
          <div className="activity-list">
            {pastData.map((activity) => (
              <ActivityCard
                key={activity._id}
                activity={activity}
                onDelete={handleDelete}
                language={language}
              />
            ))}
          </div>
        )}
      </ul>

      <ul>
        {all && (
          <div className="activity-list">
            {translations[language].allActivities}

            {displayData.map((activity) => (
              <ActivityCard
                key={activity._id}
                activity={activity}
                onDelete={handleDelete}
                language={language}
              />
            ))}
          </div>
        )}
      </ul>

      <button onClick={handleDeleteAll} disabled={username !== "admin"}>
        {translations[language].deleteAll}
      </button>

      <button onClick={handleCreateActivity}>
        {translations[language].createActivity}
      </button>
    </div>
  );
};

export default UpdateDb;
