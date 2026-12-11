// 学习进度面板的数据。每学期开学前改一次这里即可，网页上的周数、进度条、倒计时都按日期自动算。
// ⚠️ start / end 是估计值，请按学校校历改成准确日期。

export const DEGREE = {
  school: 'Monash University Malaysia',
  name: 'Bachelor of Computer Science',
  major: 'Algorithms & Software',
  start: '2026-10-19',
  end: '2029-10-31',
};

export interface Unit { code: string; name?: string }
export interface Term { name: string; start: string; end: string; units: Unit[] }

export const TERMS: Term[] = [
  {
    name: '2026 October',
    start: '2026-10-19',
    end: '2027-02-12',
    units: [
      { code: 'FIT1045', name: 'Introduction to programming' },
      { code: 'FIT1047', name: 'Introduction to computer systems, networks and security' },
      { code: 'FIT1051', name: 'Programming fundamentals in Java' },
      { code: 'FIT1058', name: 'Foundations of computing' },
    ],
  },
  {
    name: '2027 Semester 1',
    start: '2027-03-01',
    end: '2027-06-25',
    units: [
      { code: 'FIT1055', name: 'IT professional practice and ethics' },
      { code: 'FIT2094', name: 'Databases' },
      { code: 'FIT2099', name: 'Object oriented design and implementation' },
      { code: 'FIT2115' },
    ],
  },
];
