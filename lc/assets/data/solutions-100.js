/* 章节 100 题解 */
window.OLC_SOLUTIONS = Object.assign(window.OLC_SOLUTIONS || {}, {
  'B2002': {
    points: ['io'],
    idea: '最基础的输出题。直接把题目要求的字符串原样输出即可，注意英文标点、大小写，以及逗号后没有空格。',
    code: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello,World!" << endl;
    return 0;
}`
  },
  'B2025': {
    points: ['io'],
    idea: '菱形共 5 行，星号数依次为 1、3、5、3、1。可以按行硬编码，也可以用外层循环枚举行、内层先输出空格再输出星号。',
    code: `#include <iostream>
using namespace std;

int main() {
    cout << "  *" << endl;
    cout << " ***" << endl;
    cout << "*****" << endl;
    cout << " ***" << endl;
    cout << "  *" << endl;
    return 0;
}`
  },
  'P1000': {
    points: ['io'],
    idea: '字符画题，考察原样输出。用 C++ 原始字符串 R"(...)" 可以保留所有空格和换行，避免逐行手动转义。',
    code: `#include <iostream>
using namespace std;

int main() {
    cout << R"(                ********
               ************
               ####....#.
             #..###.....##....
             ###.......######              ###            ###
                ...........               #...#          #...#
               ##*#######                 #.#.#          #.#.#
            ####*******######             #.#.#          #.#.#
           ...#***.****.*###....          #...#          #...#
           ....**********##.....           ###            ###
           ....****    *****....
             ####        ####
           ######        ######
##############################################################
#...#......#.##...#......#.##...#......#.##------------------#
###########################################------------------#
#..#....#....##..#....#....##..#....#....#####################
##########################################    #----------#
#.....#......##.....#......##.....#......#    #----------#
##########################################    #----------#
#.#..#....#..##.#..#....#..##.#..#....#..#    #----------#
##########################################    ############)" << endl;
    return 0;
}`
  },
  'P1001': {
    points: ['io', 'var'],
    idea: '读入两个整数并输出它们的和。虽然数据范围只有 10^9，练习时可以直接用 long long，避免以后遇到更大数据时溢出。',
    code: `#include <iostream>
using namespace std;

int main() {
    long long a, b;
    cin >> a >> b;
    cout << a + b << endl;
    return 0;
}`
  },
  'B2005': {
    points: ['io', 'var'],
    idea: '先读入一个字符，再按三行输出：第一行两个空格加一个字符，第二行一个空格加三个字符，第三行五个字符。',
    code: `#include <iostream>
using namespace std;

int main() {
    char c;
    cin >> c;
    cout << "  " << c << endl;
    cout << " " << c << c << c << endl;
    cout << c << c << c << c << c << endl;
    return 0;
}`
  },
  'P5703': {
    points: ['op', 'var'],
    idea: '苹果总数 = 每人分到的数量 × 同学人数。两个数都可能接近 10^9，乘积要用 long long 保存。',
    code: `#include <iostream>
using namespace std;

int main() {
    long long a, b;
    cin >> a >> b;
    cout << a * b << endl;
    return 0;
}`
  },
  'P5704': {
    points: ['var', 'cast'],
    idea: '小写字母与大写字母的 ASCII 码相差 32。读入字符后减去 32，再按字符输出即可。',
    code: `#include <iostream>
using namespace std;

int main() {
    char c;
    cin >> c;
    cout << (char)(c - 32) << endl;
    return 0;
}`
  },
  'P5705': {
    points: ['io', 'var'],
    idea: '输入是“三位整数 + 小数点 + 一位小数”，把它当成字符串整体反转，正好得到题目要求的输出，比用浮点数运算更稳。',
    code: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string s;
    cin >> s;
    reverse(s.begin(), s.end());
    cout << s << endl;
    return 0;
}`
  },
  'P5706': {
    points: ['op', 'fmt'],
    idea: '每人得到的饮料 = t / n，保留三位小数；杯子总数 = 2 × n。第一行用 fixed 与 setprecision(3) 控制格式。',
    code: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double t;
    int n;
    cin >> t >> n;
    cout << fixed << setprecision(3) << t / n << endl;
    cout << 2 * n << endl;
    return 0;
}`
  },
  'P5708': {
    points: ['op', 'fmt', 'cast'],
    idea: '海伦公式：先求半周长 p = (a+b+c)/2，再算 sqrt(p(p-a)(p-b)(p-c))。结果保留一位小数，用 fixed 与 setprecision(1)。',
    code: `#include <iostream>
#include <cmath>
#include <iomanip>
using namespace std;

int main() {
    double a, b, c;
    cin >> a >> b >> c;
    double p = (a + b + c) / 2;
    double s = sqrt(p * (p - a) * (p - b) * (p - c));
    cout << fixed << setprecision(1) << s << endl;
    return 0;
}`
  },
  'P5707': {
    points: ['op', 'cast'],
    idea: '走路时间要向上取整到分钟，再加垃圾分类的 10 分钟。从 8:00 往前推 need 分钟，若变成负数就加上一天 1440 分钟，最后按两位输出。',
    code: `#include <iostream>
#include <cstdio>
using namespace std;

int main() {
    int s, v;
    cin >> s >> v;
    int walk = (s + v - 1) / v;   // 向上取整
    int need = walk + 10;
    int t = 8 * 60 - need;
    if (t < 0) t += 24 * 60;
    printf("%02d:%02d\\n", t / 60, t % 60);
    return 0;
}`
  },
  'B2029': {
    points: ['op', 'cast'],
    idea: '桶的容积 = πr²h（立方厘米），20 升 = 20000 立方厘米。用 20000 除以容积并向上取整，就是至少需要喝的桶数。',
    code: `#include <iostream>
#include <cmath>
using namespace std;

int main() {
    int h, r;
    cin >> h >> r;
    double vol = 3.14 * r * r * h;
    int ans = (int)ceil(20000.0 / vol);
    cout << ans << endl;
    return 0;
}`
  },
  'P1425': {
    points: ['op'],
    idea: '把开始和结束时间都换算成“从 0 点起经过的分钟数”，相减得到总时长，再拆成小时和分钟。',
    code: `#include <iostream>
using namespace std;

int main() {
    int a, b, c, d;
    cin >> a >> b >> c >> d;
    int total = (c * 60 + d) - (a * 60 + b);
    cout << total / 60 << " " << total % 60 << endl;
    return 0;
}`
  },
  'P1421': {
    points: ['op'],
    idea: '把元和角统一换算成“角”：总钱数 = 10a + b，笔的价格是 19 角，整除即可得到最多能买几支。',
    code: `#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    int money = a * 10 + b;
    cout << money / 19 << endl;
    return 0;
}`
  },
  'P3954': {
    points: ['op'],
    idea: '总成绩 = 20%·A + 30%·B + 50%·C。为避免小数，可写成 (2A + 3B + 5C) / 10；输入都是 10 的倍数，结果一定是整数。',
    code: `#include <iostream>
using namespace std;

int main() {
    int a, b, c;
    cin >> a >> b >> c;
    cout << (a * 2 + b * 3 + c * 5) / 10 << endl;
    return 0;
}`
  }
});
