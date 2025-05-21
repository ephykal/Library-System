export const calculateFine = (daysLate: number, ratePerDay = 100): number => {
  return daysLate * ratePerDay;
};

// export const calculateFine = (
//   daysLate: number,
//   ratePerDay = "₦100"
// ): string => {
//   return (daysLate * parseFloat(ratePerDay.replace("₦", ""))).toString();
// };
