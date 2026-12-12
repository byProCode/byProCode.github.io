// 学习进度面板的数据。每学期开学前改一次这里即可，网页上的周数、进度条、倒计时都按日期自动算。
// ⚠️ start / end 是估计值，请按学校校历改成准确日期。

export const DEGREE = {
  school: 'Monash University Malaysia',
  name: 'Bachelor of Computer Science',
  major: 'Algorithms & Software',
  start: '2026-10-19',
  end: '2029-10-31',
};

/** zh / en 是首页上用的短名，可以不填 */
export interface Unit { code: string; name?: string; zh?: string; en?: string }
export interface Term { name: string; start: string; end: string; units: Unit[] }

export const TERMS: Term[] = [
  {
    name: '2026 October',
    start: '2026-10-19',
    end: '2027-02-12',
    units: [
      { code: 'FIT1045', name: 'Introduction to programming', zh: '编程入门', en: 'Programming' },
      { code: 'FIT1047', name: 'Introduction to computer systems, networks and security', zh: '计算机系统', en: 'Computer systems' },
      { code: 'FIT1051', name: 'Programming fundamentals in Java', zh: 'Java 基础', en: 'Java' },
      { code: 'FIT1058', name: 'Foundations of computing', zh: '计算基础', en: 'Computing foundations' },
    ],
  },
  {
    name: '2027 Semester 1',
    start: '2027-03-01',
    end: '2027-06-25',
    units: [
      { code: 'FIT1055', name: 'IT professional practice and ethics', zh: 'IT 职业实践', en: 'IT practice' },
      { code: 'FIT2094', name: 'Databases', zh: '数据库', en: 'Databases' },
      { code: 'FIT2099', name: 'Object oriented design and implementation', zh: '面向对象设计', en: 'Object-oriented design' },
      { code: 'FIT2115' },
    ],
  },
];
