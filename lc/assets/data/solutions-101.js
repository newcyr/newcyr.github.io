/* 章节 101 题解 */
window.OLC_SOLUTIONS = Object.assign(window.OLC_SOLUTIONS || {}, {
  'P2433': {
    points: ['if', 'nested'],
    idea: '题目给出 14 个独立的小问题，读入编号 T 后用 if / else if 分别输出对应答案。第 2、3、5、9、10、13、14 题需要先算出结果；其余直接输出。这是一道很好的“多分支 + 数学”练习。',
    code: `#include <iostream>
#include <cmath>
#include <iomanip>
using namespace std;

int main() {
    int T;
    cin >> T;
    if (T == 1) {
        cout << "I love Luogu!";
    } else if (T == 2) {
        cout << 6 << " " << 4;
    } else if (T == 3) {
        cout << 3 << endl << 12 << endl << 2;
    } else if (T == 4) {
        cout << fixed << setprecision(3) << 500.0 / 3;
    } else if (T == 5) {
        cout << (260 + 220) / (12 + 20);
    } else if (T == 6) {
        cout << sqrt(9 * 9 + 6 * 6);
    } else if (T == 7) {
        cout << 110 << endl << 90 << endl << 0;
    } else if (T == 8) {
        double pi = 3.141593;
        cout << 2 * pi * 5 << endl;
        cout << pi * 5 * 5 << endl;
        cout << 4.0 / 3 * pi * 125;
    } else if (T == 9) {
        cout << 22;
    } else if (T == 10) {
        cout << 9;
    } else if (T == 11) {
        cout << 100.0 / 3;
    } else if (T == 12) {
        cout << 13 << endl << "R";
    } else if (T == 13) {
        double v = 4.0 / 3 * 3.141593 * (64 + 1000);
        cout << (int)cbrt(v);
    } else if (T == 14) {
        cout << 50;
    }
    return 0;
}`
  },
  'P5709': {
    points: ['if', 'bool'],
    idea: '如果 t = 0，苹果会瞬间被吃完，答案是 0；否则已经吃掉的苹果数是 ceil(s / t)，剩余完整苹果数为 max(0, m - 已吃掉)。注意向上取整与不能出现负数。',
    code: `#include <iostream>
#include <algorithm>
using namespace std;

int main() {
    int m, t, s;
    cin >> m >> t >> s;
    if (t == 0) {
        cout << 0 << endl;
        return 0;
    }
    int eaten = (s + t - 1) / t;
    cout << max(0, m - eaten) << endl;
    return 0;
}`
  },
  'P5710': {
    points: ['bool', 'if'],
    idea: '把两个性质分别存成布尔值 p1（偶数）、p2（大于 4 且不大于 12）。小 A 要 p1 && p2，Uim 要 p1 || p2，小 B 要恰好一个成立（异或），正妹要两个都不成立。',
    code: `#include <iostream>
using namespace std;

int main() {
    int x;
    cin >> x;
    bool p1 = (x % 2 == 0);
    bool p2 = (x > 4 && x <= 12);
    cout << (p1 && p2) << " ";
    cout << (p1 || p2) << " ";
    cout << (p1 != p2) << " ";
    cout << (!p1 && !p2) << endl;
    return 0;
}`
  },
  'P5711': {
    points: ['bool', 'if'],
    idea: '闰年判断条件：能被 4 整除且不能被 100 整除，或者能被 400 整除。用一个布尔表达式直接输出 0 或 1。',
    code: `#include <iostream>
using namespace std;

int main() {
    int y;
    cin >> y;
    bool leap = (y % 4 == 0 && y % 100 != 0) || (y % 400 == 0);
    cout << leap << endl;
    return 0;
}`
  },
  'P5712': {
    points: ['if'],
    idea: '按 x 是否为 1 决定 apple 是否加 s。x = 0 和 x = 1 都用单数，其余用复数。',
    code: `#include <iostream>
using namespace std;

int main() {
    int x;
    cin >> x;
    cout << "Today, I ate " << x;
    if (x > 1) cout << " apples.";
    else cout << " apple.";
    cout << endl;
    return 0;
}`
  },
  'P5713': {
    points: ['if', 'bool'],
    idea: '本地配置总时间 5n，洛谷团队总时间 11 + 3n。按题目要求，只有本地严格更短才输出 Local，否则输出 Luogu。',
    code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    if (5 * n < 11 + 3 * n) cout << "Local" << endl;
    else cout << "Luogu" << endl;
    return 0;
}`
  },
  'P5714': {
    points: ['if', 'nested', 'compare'],
    idea: '先算 BMI = m / h²，再按区间判断。小于 18.5 过轻，18.5~24 正常，大于等于 24 先输出 BMI（默认精度）再换行输出 Overweight。',
    code: `#include <iostream>
using namespace std;

int main() {
    double m, h;
    cin >> m >> h;
    double bmi = m / (h * h);
    if (bmi < 18.5) {
        cout << "Underweight" << endl;
    } else if (bmi < 24) {
        cout << "Normal" << endl;
    } else {
        cout << bmi << endl << "Overweight" << endl;
    }
    return 0;
}`
  },
  'P5715': {
    points: ['if', 'nested'],
    idea: '只有三个数，可以用三次比较交换，把最小值换到 a、最大值换到 c；也可以存入数组后调用 sort。初学阶段建议手写 if 交换，理解分支。',
    code: `#include <iostream>
#include <algorithm>
using namespace std;

int main() {
    int a, b, c;
    cin >> a >> b >> c;
    if (a > b) swap(a, b);
    if (a > c) swap(a, c);
    if (b > c) swap(b, c);
    cout << a << " " << b << " " << c << endl;
    return 0;
}`
  },
  'P5716': {
    points: ['switch', 'if'],
    idea: '先判断闰年得到二月天数，再用 switch 按月份输出。1、3、5、7、8、10、12 月 31 天，4、6、9、11 月 30 天，2 月看闰年。',
    code: `#include <iostream>
using namespace std;

int main() {
    int y, m;
    cin >> y >> m;
    bool leap = (y % 4 == 0 && y % 100 != 0) || (y % 400 == 0);
    int days;
    switch (m) {
        case 1: case 3: case 5: case 7: case 8: case 10: case 12:
            days = 31; break;
        case 4: case 6: case 9: case 11:
            days = 30; break;
        default:
            days = leap ? 29 : 28;
    }
    cout << days << endl;
    return 0;
}`
  },
  'P1085': {
    points: ['if', 'nested'],
    idea: '依次读入 7 天的两段上课时间，算每天总时长。只统计超过 8 小时的天，记录最大值及其最早出现的星期编号。',
    code: `#include <iostream>
using namespace std;

int main() {
    int bestDay = 0, bestTime = 8;
    for (int i = 1; i <= 7; i++) {
        int a, b;
        cin >> a >> b;
        int t = a + b;
        if (t > bestTime) {
            bestTime = t;
            bestDay = i;
        }
    }
    cout << bestDay << endl;
    return 0;
}`
  },
  'P1909': {
    points: ['if', 'nested'],
    idea: '三种包装分别计算：需要购买 ceil(n / 每包数量) 包，花费 = 包数 × 单价，三者取最小。注意不能拆包，所以要向上取整。',
    code: `#include <iostream>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    int ans = 1000000000;
    for (int i = 0; i < 3; i++) {
        int num, price;
        cin >> num >> price;
        int packs = (n + num - 1) / num;
        ans = min(ans, packs * price);
    }
    cout << ans << endl;
    return 0;
}`
  },
  'P5717': {
    points: ['if', 'nested', 'bool'],
    idea: '先把三条边排序为 a ≤ b ≤ c。若 a + b ≤ c 不能构成三角形；否则比较 a² + b² 与 c² 判断直角、锐角或钝角。最后再判断等腰与等边，输出顺序按题目要求。',
    code: `#include <iostream>
#include <algorithm>
using namespace std;

int main() {
    long long a, b, c;
    cin >> a >> b >> c;
    if (a > b) swap(a, b);
    if (a > c) swap(a, c);
    if (b > c) swap(b, c);
    if (a + b <= c) {
        cout << "Not triangle" << endl;
        return 0;
    }
    long long l = a * a + b * b, r = c * c;
    if (l == r) cout << "Right triangle" << endl;
    else if (l > r) cout << "Acute triangle" << endl;
    else cout << "Obtuse triangle" << endl;
    if (a == b || b == c || a == c) cout << "Isosceles triangle" << endl;
    if (a == b && b == c) cout << "Equilateral triangle" << endl;
    return 0;
}`
  },
  'P1422': {
    points: ['if', 'nested'],
    idea: '电费是分段累加的：前 150 度一个价，151~400 度部分另一个价，超过 400 度的部分再一个价。按用电量分三种情况计算，最后保留一位小数。',
    code: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int x;
    cin >> x;
    double ans;
    if (x <= 150) {
        ans = x * 0.4463;
    } else if (x <= 400) {
        ans = 150 * 0.4463 + (x - 150) * 0.4663;
    } else {
        ans = 150 * 0.4463 + 250 * 0.4663 + (x - 400) * 0.5663;
    }
    cout << fixed << setprecision(1) << ans << endl;
    return 0;
}`
  },
  'P1424': {
    points: ['if', 'nested'],
    idea: '从星期 x 开始连续过 n 天，累加其中所有工作日的 250 公里。可以直接循环 n 天（n ≤ 10⁶ 完全可行），每到周六、周日就跳过。',
    code: `#include <iostream>
using namespace std;

int main() {
    int x, n;
    cin >> x >> n;
    long long ans = 0;
    int day = x;
    for (int i = 0; i < n; i++) {
        if (day != 6 && day != 7) ans += 250;
        day++;
        if (day == 8) day = 1;
    }
    cout << ans << endl;
    return 0;
}`
  },
  'P1888': {
    points: ['if', 'bool'],
    idea: '较小锐角的正弦值 = 最短边 / 斜边。先排序找到最短边 a 与最长边 c，再除以它们的最大公约数完成约分。',
    code: `#include <iostream>
#include <algorithm>
using namespace std;

int gcd(int a, int b) {
    while (b) {
        int t = a % b;
        a = b;
        b = t;
    }
    return a;
}

int main() {
    int a, b, c;
    cin >> a >> b >> c;
    if (a > b) swap(a, b);
    if (a > c) swap(a, c);
    if (b > c) swap(b, c);
    int g = gcd(a, c);
    cout << a / g << "/" << c / g << endl;
    return 0;
}`
  },
  'P1046': {
    points: ['if', 'bool'],
    idea: '陶陶能够到的最大高度 = 手伸直高度 + 板凳高度 30。逐个比较 10 个苹果的高度，不超过这个高度就能摘到。',
    code: `#include <iostream>
using namespace std;

int main() {
    int h[10];
    for (int i = 0; i < 10; i++) cin >> h[i];
    int reach;
    cin >> reach;
    reach += 30;
    int ans = 0;
    for (int i = 0; i < 10; i++) {
        if (h[i] <= reach) ans++;
    }
    cout << ans << endl;
    return 0;
}`
  },
  'P4414': {
    points: ['if', 'nested'],
    idea: '先把三个数排序成 x ≤ y ≤ z，再读入顺序字符串。字符 A 对应最小值，B 对应中间值，C 对应最大值，按顺序输出即可。',
    code: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    int a, b, c;
    cin >> a >> b >> c;
    if (a > b) swap(a, b);
    if (a > c) swap(a, c);
    if (b > c) swap(b, c);
    string s;
    cin >> s;
    for (char ch : s) {
        if (ch == 'A') cout << a << " ";
        else if (ch == 'B') cout << b << " ";
        else cout << c << " ";
    }
    cout << endl;
    return 0;
}`
  },
  'P1055': {
    points: ['if', 'nested'],
    idea: '遍历前 12 个字符，跳过减号，把数字依次乘以 1~9 求和；对 11 取模得到识别码（10 记作 X）。与输入最后一位比较：相同输出 Right，否则把最后一位改成正确值后输出。',
    code: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string s;
    cin >> s;
    int sum = 0, k = 1;
    for (int i = 0; i < 12; i++) {
        if (s[i] == '-') continue;
        sum += (s[i] - '0') * k;
        k++;
    }
    int mod = sum % 11;
    char code = (mod == 10) ? 'X' : (char)('0' + mod);
    if (s[12] == code) {
        cout << "Right" << endl;
    } else {
        s[12] = code;
        cout << s << endl;
    }
    return 0;
}`
  }
});
