const point = (name: string) => ({ name, detail: name, source: 0 });
export const groups = [
  { name: "传输", points: [point("TCP"), point("UDP")] },
  { name: "网络", points: [point("IP"), point("路由")] },
];
