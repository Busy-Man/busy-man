// 맵 좌표·도로 그래프·무작위 경로 정의.
// 렌더링과 주행 로직이 같은 정적 데이터를 중복해서 갖지 않도록 이 파일만 참조한다.

// docs/aaa.jpg 원본 좌표에 배율만 적용한다. 그래프 구조와 비율은 유지한다.
const MAP_SCALE = 2.1;
const N_RAW = {
  START: [0, 33],
  N1: [13, 33],
  N2: [13, 9],
  T1: [13, 20],
  B1: [13, 50],
  N7: [13, 69],
  B2: [30, 9],
  C1: [26, 33],
  B3: [39, 33],
  N3: [49, 33],
  J1: [49, 9],
  T3: [49, 19],
  B4: [49, 50],
  N5: [49, 69],
  T2: [27, 69],
  J2: [61, 9],
  C2: [61, 20],
  N4: [61, 33],
  B5: [61, 47],
  N6: [61, 69],
  B6: [72, 9],
  T4: [68, 33],
  J3: [87, 9],
  B7: [87, 33],
  C3: [87, 50],
  N8: [87, 69],
  T5: [106, 9],
  END2: [122, 9],
  B8: [103, 69],
  END3: [122, 69],
};

export const MAP_NODES = Object.fromEntries(
  Object.entries(N_RAW).map(([name, [x, z]]) => [
    name,
    [x * MAP_SCALE, z * MAP_SCALE],
  ]),
);

export const ROADS = [
  ["START", "N1"],
  ["N1", "T1", "N2"],
  ["N2", "B2"],
  ["B2", "J1"],
  ["N1", "C1", "B3"],
  ["B3", "N3"],
  ["N1", "B1"],
  ["B1", "N7"],
  ["N7", "T2", "N5"],
  ["J1", "T3", "N3"],
  ["J1", "J2"],
  ["N3", "B4"],
  ["B4", "N5"],
  ["N3", "N4"],
  ["J2", "C2", "N4"],
  ["J2", "B6"],
  ["B6", "J3"],
  ["N4", "T4", "B7"],
  ["N5", "N6", "B5"],
  ["B5", "N4"],
  ["B7", "J3"],
  ["B7", "C3", "N8"],
  ["N8", "B8"],
  ["B8", "END3"],
  ["J3", "T5", "END2"],
];

// docs/map/맵 시간 배분.md §4-1의 유효 경로 9개. 각 | 구간이 하나의 도로 홉이다.
const ROUTE_SPECS = [
  "START,N1|N1,C1,B3|B3,N3|N3,B4|B4,N5|N5,N6,B5|B5,N4|N4,T4,B7|B7,J3|J3,T5,END2",
  "START,N1|N1,C1,B3|B3,N3|N3,B4|B4,N5|N5,N6,B5|B5,N4|N4,T4,B7|B7,C3,N8|N8,B8|B8,END3",
  "START,N1|N1,B1|B1,N7|N7,T2,N5|N5,N6,B5|B5,N4|N4,T4,B7|B7,J3|J3,T5,END2",
  "START,N1|N1,B1|B1,N7|N7,T2,N5|N5,N6,B5|B5,N4|N4,T4,B7|B7,C3,N8|N8,B8|B8,END3",
  "START,N1|N1,T1,N2|N2,B2|B2,J1|J1,T3,N3|N3,N4|N4,T4,B7|B7,J3|J3,T5,END2",
  "START,N1|N1,T1,N2|N2,B2|B2,J1|J1,T3,N3|N3,N4|N4,T4,B7|B7,C3,N8|N8,B8|B8,END3",
  "START,N1|N1,T1,N2|N2,B2|B2,J1|J1,J2|J2,C2,N4|N4,T4,B7|B7,J3|J3,T5,END2",
  "START,N1|N1,T1,N2|N2,B2|B2,J1|J1,J2|J2,C2,N4|N4,T4,B7|B7,C3,N8|N8,B8|B8,END3",
  "START,N1|N1,T1,N2|N2,B2|B2,J1|J1,J2|J2,B6|B6,J3|B7,J3|B7,C3,N8|N8,B8|B8,END3",
];

export const ROUTES = ROUTE_SPECS.map((route) =>
  route.split("|").map((hop) => hop.split(",")),
);

export const NODE_DEGREE = {};
for (const road of ROADS) {
  for (const name of [road[0], road[road.length - 1]])
    NODE_DEGREE[name] = (NODE_DEGREE[name] || 0) + 1;
}

export const BUILDING_NEIGHBORS = {
  B1: ["N1", "N7"],
  B2: ["N2", "J1"],
  B3: ["C1", "N3"],
  B4: ["N3", "N5"],
  B5: ["N6", "N4"],
  B6: ["J2", "J3"],
  B8: ["N8", "END3"],
};

export function pt(id) {
  return MAP_NODES[id];
}

export function nodeZone(name) {
  if (/^T\d+$/.test(name)) return "T";
  if (/^C\d+$/.test(name)) return "C";
  return null;
}

export function buildRouteWaypoints(hops) {
  let names = [...hops[0]];
  for (let i = 1; i < hops.length; i++) {
    let hop = hops[i];
    if (hop[0] !== names[names.length - 1]) hop = [...hop].reverse();
    names = names.concat(hop.slice(1));
  }
  return { names, waypoints: names.map(pt) };
}
