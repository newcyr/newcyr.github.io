/* OPEN LEARN C++ — chapter intros, knowledge points, checkpoints */
window.OLC_CHAPTERS = [
/* ============================================================ 100 */
{
  id: 100,
  title: '【入门1】顺序结构',
  sub: 'Sequential Structure',
  desc: '从 Hello,World! 开始，掌握输入、输出、变量、算术运算与小数精度，写出第一条真正“能算数”的程序。',
  intro: `
    <p class="intro-lead">顺序结构是程序最朴素的形态：代码从上到下依次执行，一条语句做完再做下一条。本章 15 道题只要求“读入 → 计算 → 输出”，不涉及判断与循环，正是熟悉 C++ 基本写法的阶段。</p>
    <p>你会反复用到同一个程序骨架：包含头文件、<code>using namespace std;</code>、<code>int main()</code>、读入数据、计算、输出、<code>return 0;</code>。请把这段骨架练到不看键盘也能写出来。</p>
    <h3>本章学习路线</h3>
    <ul>
      <li><strong>输出与输入：</strong><code>cout</code> / <code>cin</code>，换行与空格的区别。</li>
      <li><strong>变量与类型：</strong><code>int</code>、<code>long long</code>、<code>double</code>、<code>char</code> 该选哪一个。</li>
      <li><strong>算术运算：</strong>整数除法会截断，取模 <code>%</code> 得到余数。</li>
      <li><strong>格式控制：</strong><code>fixed &lt;&lt; setprecision(2)</code> 保留小数，避免答案格式错误。</li>
      <li><strong>单位与边界：</strong>时间、金钱、面积题先统一单位，再代入公式。</li>
    </ul>
    <div class="note"><b>学习建议：</b>每道题先在纸上写出输入、公式、输出三行，再翻译成代码。顺序结构题 90% 的错误不是语法，而是公式或单位写错。</div>`,
  knowledge: [
    {
      id: 'io',
      title: '输入输出：cin 与 cout',
      html: `
        <p><code>cout</code> 把数据送到屏幕，<code>&lt;&lt;</code> 可以连续接多个输出项；<code>endl</code> 表示换行并刷新缓冲区，<code>"\\n"</code> 只换行，速度更快。</p>
        <pre class="code">#include &lt;iostream&gt;
using namespace std;
int main(){
    cout &lt;&lt; "Hello,World!" &lt;&lt; endl;
    int a, b;
    cin &gt;&gt; a &gt;&gt; b;
    cout &lt;&lt; a + b &lt;&lt; "\\n";
    return 0;
}</pre>
        <p><code>cin &gt;&gt;</code> 以空白（空格、换行、Tab）为分隔，自动跳过前导空白；读字符串时遇到空白就停。需要读整行时用 <code>getline(cin, s)</code>，后面字符串章节会讲。</p>
        <p>如果题目要求“输出一行 hello”，不要多打空格；如果要求两个数之间用空格隔开，就写 <code>cout &lt;&lt; a &lt;&lt; " " &lt;&lt; b;</code>。</p>`
    },
    {
      id: 'var',
      title: '变量与数据类型',
      html: `
        <p>变量是存放数据的盒子，声明时要给类型。入门阶段常用四种：</p>
        <ul>
          <li><code>int</code>：约 −2.1×10⁹ 到 2.1×10⁹，最常用。</li>
          <li><code>long long</code>：约 ±9.2×10¹⁸，答案可能超过 20 亿时使用。</li>
          <li><code>double</code>：小数，有效数字约 15 位。</li>
          <li><code>char</code>：单个字符，如 <code>'A'</code>、<code>'7'</code>；注意用单引号。</li>
        </ul>
        <pre class="code">int n = 10;
long long sum = 0;
double pi = 3.14159;
char ch = 'A';
bool ok = true;</pre>
        <p>变量名要有意义：<code>n</code>、<code>m</code>、<code>ans</code>、<code>sum</code>、<code>price</code>。不要用 <code>int int;</code> 这类和关键字冲突的名字。</p>`
    },
    {
      id: 'op',
      title: '算术运算与整数除法',
      html: `
        <p>基本运算符：<code>+ - * / %</code>。其中 <code>/</code> 在两边都是整数时做<strong>整除</strong>，直接丢掉小数部分；<code>%</code> 求余数，只能用于整数。</p>
        <pre class="code">int a = 7, b = 2;
cout &lt;&lt; a / b;   // 3
cout &lt;&lt; a % b;   // 1
cout &lt;&lt; a / 2.0; // 3.5，因为 2.0 是 double</pre>
        <p>优先级和数学一致：先乘除取模，后加减；不确定就加括号。混合运算时，只要有一个操作数是 <code>double</code>，结果就是 <code>double</code>。</p>
        <div class="note"><b>易错：</b><code>5 / 2 * 2</code> 的结果是 4，不是 5。想得到 5 应写 <code>5.0 / 2 * 2</code>。</div>`
    },
    {
      id: 'fmt',
      title: '保留小数与输出格式',
      html: `
        <p>题目说“保留两位小数”时，用 <code>fixed</code> 固定小数位，再用 <code>setprecision(2)</code> 指定两位，需要包含 <code>&lt;iomanip&gt;</code>。</p>
        <pre class="code">#include &lt;iomanip&gt;
cout &lt;&lt; fixed &lt;&lt; setprecision(2) &lt;&lt; 3.14159; // 3.14
// 或者
printf("%.2f", 3.14159);</pre>
        <p><code>fixed</code> 会四舍五入，并且之后所有浮点输出都保持同样的小数位数。若中途想恢复默认，使用 <code>defaultfloat</code>。</p>
        <p>整数不需要 <code>setprecision</code>；用 <code>printf("%d", x)</code> 时要注意 <code>long long</code> 用 <code>%lld</code>。</p>`
    },
    {
      id: 'cast',
      title: '类型转换与精度',
      html: `
        <p>整数除以整数会截断。想得到小数，先把其中一个数转成 <code>double</code>：</p>
        <pre class="code">int a = 5, b = 2;
double x = 1.0 * a / b;   // 2.5
double y = (double)a / b; // 2.5</pre>
        <p>把 <code>double</code> 赋给 <code>int</code> 会丢掉小数部分，且不会四舍五入：<code>int z = 2.9;</code> 得到 2。需要四舍五入时用 <code>round()</code> 或加 0.5 后取整。</p>
        <p>比较两个浮点数是否相等时，不要写 <code>a == b</code>，应判断 <code>fabs(a - b) &lt; 1e-6</code>。本章先知道即可，分支章节会再强调。</p>`
    }
  ],
  quizzes: [
    {
      q: '要在屏幕上输出 Hello,World! 并换行，下面哪一句最直接、最规范？',
      options: ['cout << "Hello,World!";', 'cout << "Hello,World!" << endl;', 'cin >> "Hello,World!";', 'printf(Hello,World!);'],
      answer: 1,
      explain: '字符串要用双引号，输出用 cout，换行用 endl 或 "\\n"。'
    },
    {
      q: '执行 int a = 7, b = 2; cout << a / b; 输出是什么？',
      options: ['3.5', '3', '4', '1'],
      answer: 1,
      explain: '两个整数相除做整除，小数部分被丢弃，结果是 3。想要 3.5 需要写成 7.0 / 2。'
    },
    {
      q: '题目要求输出保留两位小数，下列写法正确的是？',
      options: ['cout << fixed << setprecision(2) << x;', 'cout << setprecision(2);', 'cout << x << ".00";', 'cout << round(x, 2);'],
      answer: 0,
      explain: 'fixed 与 setprecision(2) 配合使用，并需要 #include <iomanip>。'
    },
    {
      q: '计算 1 到 100000 的累加和，变量 sum 最稳妥的类型是？',
      options: ['char', 'int', 'long long', 'bool'],
      answer: 2,
      explain: '1+...+100000 = 5000050000，超过 int 上限，应使用 long long。'
    },
    {
      q: 'double x = 5; cout << x / 2; 的输出是？',
      options: ['2', '2.5', '3', '编译错误'],
      answer: 1,
      explain: 'x 是 double，5/2 按浮点除法计算，得到 2.5。'
    }
  ]
},

/* ============================================================ 101 */
{
  id: 101,
  title: '【入门2】分支结构',
  sub: 'Branching Structure',
  desc: '让程序学会“看情况办事”：关系运算、if/else、多分支、switch，以及浮点数比较与常见陷阱。',
  intro: `
    <p class="intro-lead">分支结构让程序根据条件选择执行路径。本章从最简单的“判断奇偶”一路走到闰年、月份天数、成绩等级和 ISBN 校验，核心只有一句话：把题目中的“如果……就……”翻译成 <code>if</code>。</p>
    <p>写分支题的关键不是语法，而是<strong>把所有情况列全</strong>：条件之间是否互斥？边界取不取等号？先判断大范围还是小范围？建议先在纸上画一条数轴，把区间标出来。</p>
    <h3>本章学习路线</h3>
    <ul>
      <li><strong>关系与逻辑：</strong><code>&gt; &lt; &gt;= &lt;= == !=</code>，以及 <code>&amp;&amp;</code>、<code>||</code>、<code>!</code>。</li>
      <li><strong>if / else：</strong>单分支、双分支、花括号与缩进。</li>
      <li><strong>多分支：</strong><code>else if</code> 链的顺序与互斥性。</li>
      <li><strong>switch：</strong>离散取值时更清晰，别忘了 <code>break</code>。</li>
      <li><strong>浮点比较：</strong>不要直接用 <code>==</code> 比较小数。</li>
    </ul>
    <div class="note"><b>高频错误：</b>把判断相等写成 <code>=</code>；闰年条件漏掉“整百年但要被 400 整除”；分段函数把区间写重叠。</div>`,
  knowledge: [
    {
      id: 'bool',
      title: '布尔值与关系运算',
      html: `
        <p>关系运算的结果是 <code>bool</code>：成立为 <code>true</code>（1），不成立为 <code>false</code>（0）。</p>
        <pre class="code">int a = 5, b = 3;
bool p = a &gt; b;          // true
bool q = (a == 5 &amp;&amp; b &lt; 5); // true
bool r = !p;             // false</pre>
        <p><code>&amp;&amp;</code> 表示“并且”，<code>||</code> 表示“或者”，<code>!</code> 表示“非”。它们遵循短路求值：<code>a != 0 &amp;&amp; b / a &gt; 1</code> 在 a 为 0 时不会计算右边，可避免除零。</p>`
    },
    {
      id: 'if',
      title: 'if 与 if…else',
      html: `
        <p>单分支只在一个条件成立时做事；双分支用 <code>else</code> 处理另一条路。</p>
        <pre class="code">if (n % 2 == 0) {
    cout &lt;&lt; "even";
} else {
    cout &lt;&lt; "odd";
}</pre>
        <p>即使只有一条语句，也建议写花括号，减少后续修改时的错误。条件表达式不要加分号：<code>if (x &gt; 0);</code> 会让后面的语句与 if 脱钩。</p>`
    },
    {
      id: 'nested',
      title: '多分支与嵌套判断',
      html: `
        <p>多个互斥区间用 <code>else if</code> 串起来，从上到下依次判断，命中一个就跳出整条链。</p>
        <pre class="code">if (score &gt;= 90) {
    cout &lt;&lt; "A";
} else if (score &gt;= 80) {
    cout &lt;&lt; "B";
} else if (score &gt;= 60) {
    cout &lt;&lt; "C";
} else {
    cout &lt;&lt; "D";
}</pre>
        <p>顺序很重要：如果把 <code>score &gt;= 60</code> 放在最前面，90 分也会先命中它。写区间时坚持“从大到小”或“从小到大”，并检查端点是否只属于一个区间。</p>
        <p>嵌套是在一个分支里再写分支，适合“先分类、再细分”的题目；层数多时可以用提前 <code>return</code> 或合并条件来简化。</p>`
    },
    {
      id: 'switch',
      title: 'switch 语句',
      html: `
        <p>当判断的是少量离散整数（月份、等级、选项）时，<code>switch</code> 比一长串 <code>else if</code> 更清楚。</p>
        <pre class="code">switch (month) {
    case 1: case 3: case 5: case 7:
    case 8: case 10: case 12:
        days = 31; break;
    case 4: case 6: case 9: case 11:
        days = 30; break;
    default:
        days = 28; break;
}</pre>
        <p>每个 <code>case</code> 末尾通常要 <code>break</code>，否则会继续执行下一个分支（称为“穿透”）。有时故意利用穿透合并多个取值，如上例。</p>`
    },
    {
      id: 'compare',
      title: '浮点数比较与常见陷阱',
      html: `
        <p>浮点数在计算机中是近似存储的，<code>0.1 + 0.2 == 0.3</code> 可能为假。判断相等应使用误差范围：</p>
        <pre class="code">#include &lt;cmath&gt;
if (fabs(a - b) &lt; 1e-6) {
    // 认为 a 与 b 相等
}</pre>
        <p>另一类高频错误是把 <code>==</code> 写成 <code>=</code>：<code>if (x = 0)</code> 会把 0 赋给 x，然后条件为假，编译器可能只给警告。打开 <code>-Wall</code> 能帮你发现它。</p>
        <p>判断“能否被整除”用 <code>a % b == 0</code>，注意 b 不能为 0；判断字符是否为数字用 <code>ch &gt;= '0' &amp;&amp; ch &lt;= '9'</code>。</p>`
    }
  ],
  quizzes: [
    {
      q: '下面哪个条件能正确判断年份 y 是闰年？',
      options: ['y % 4 == 0', 'y % 4 == 0 && y % 100 != 0', '(y % 4 == 0 && y % 100 != 0) || y % 400 == 0', 'y % 400 == 0'],
      answer: 2,
      explain: '闰年规则：能被 4 整除且不能被 100 整除，或者能被 400 整除。'
    },
    {
      q: '代码 if (x = 0) { ... } 的主要问题是？',
      options: ['语法错误，无法编译', '把 0 赋给 x，条件恒为假', 'x 必须为 double', '会自动变成 x == 0'],
      answer: 1,
      explain: '= 是赋值，整个表达式的值是 0，被当作 false。应写 x == 0。'
    },
    {
      q: '把三个整数按从小到大输出，最稳妥的做法是？',
      options: ['直接按输入顺序输出', '用 if 比较并交换，使 a ≤ b ≤ c', '用 switch 枚举所有情况', '把三个数相加'],
      answer: 1,
      explain: '通过若干次条件交换把最小值放到 a、最大值放到 c，是经典做法。'
    },
    {
      q: 'switch 的某个 case 末尾忘记写 break，会发生什么？',
      options: ['编译错误', '自动跳出 switch', '继续执行下一个 case（穿透）', '回到第一个 case'],
      answer: 2,
      explain: 'switch 会从匹配的 case 开始一直往下执行，直到遇到 break 或结束。'
    },
    {
      q: '判断两个 double 变量 a、b 是否相等，推荐写法是？',
      options: ['a == b', 'a = b', 'fabs(a - b) < 1e-6', 'a != b'],
      answer: 2,
      explain: '浮点误差使直接相等比较不可靠，应使用一个很小的误差范围。'
    },
    {
      q: '分段函数用 else if 实现时，最需要注意什么？',
      options: ['每个条件都要加 !', '区间的顺序与端点不能重叠或遗漏', '必须使用 switch', '必须把条件写成字符串'],
      answer: 1,
      explain: 'else if 从上到下命中即停止，区间顺序和端点划分决定了结果是否正确。'
    }
  ]
},

/* ============================================================ 102 */
{
  id: 102,
  title: '【入门3】循环结构',
  sub: 'Loop Structure',
  desc: '用 for / while / do-while 让计算机重复劳动：求和、枚举、数位处理、质数判断与图形打印。',
  intro: `
    <p class="intro-lead">循环是程序真正开始“有力量”的地方。本章题目从找最小值、分类平均，到阶乘之和、金币、回文质数、数字反转，本质上都是同一件事：<strong>把重复动作写成循环，并想清楚循环变量从哪开始、到哪结束、每次怎么变</strong>。</p>
    <p>写循环前先回答三个问题：循环变量是什么？循环条件是什么？循环体每轮做什么？把这三件事写清楚，代码通常不会错。</p>
    <h3>本章学习路线</h3>
    <ul>
      <li><strong>for：</strong>已知次数时首选，注意 <code>&lt;</code> 与 <code>&lt;=</code>。</li>
      <li><strong>while / do-while：</strong>次数未知、依赖条件时使用。</li>
      <li><strong>嵌套循环：</strong>外层控制行，内层控制列。</li>
      <li><strong>break / continue：</strong>提前结束或跳过本轮。</li>
      <li><strong>枚举与判定：</strong>质数、回文、数位拆分。</li>
    </ul>
    <div class="note"><b>调试技巧：</b>循环结果不对时，先在循环里打印每轮的变量值（记得提交前删掉），比盯着代码猜快得多。</div>`,
  knowledge: [
    {
      id: 'for',
      title: 'for 循环',
      html: `
        <p><code>for (初始化; 条件; 更新)</code> 把循环的三要素写在一行，最适合“执行固定次数”的场景。</p>
        <pre class="code">int sum = 0;
for (int i = 1; i &lt;= n; i++) {
    sum += i;
}
cout &lt;&lt; sum;</pre>
        <p>循环变量 <code>i</code> 通常从 1 或 0 开始；题目说“前 n 个”就循环 <code>1..n</code>，数组下标则常用 <code>0..n-1</code>。循环结束后，若 i 定义在 for 内，就不能在外部使用。</p>`
    },
    {
      id: 'while',
      title: 'while 与 do-while',
      html: `
        <p><code>while</code> 先判断条件，可能一次都不执行；<code>do-while</code> 先执行一次再判断，至少执行一次。</p>
        <pre class="code">while (x &gt; 0) {
    cout &lt;&lt; x % 10;
    x /= 10;
}

do {
    x--;
} while (x &gt; 0);</pre>
        <p>数位拆分、不断除 2、读入直到 EOF 等“不知道要循环几次”的题，用 while 更自然。务必保证循环体能让条件最终变假，否则会死循环。</p>`
    },
    {
      id: 'nested',
      title: '嵌套循环与图形输出',
      html: `
        <p>嵌套循环中，外层每走一步，内层完整跑一轮。打印图形时通常“外层控制行号，内层控制每行内容”。</p>
        <pre class="code">for (int i = 1; i &lt;= n; i++) {
    for (int j = 1; j &lt;= i; j++) {
        cout &lt;&lt; '*';
    }
    cout &lt;&lt; '\\n';
}</pre>
        <p>先找规律：第 i 行有几个空格、几个字符？把规律写成关于 i 的表达式，再决定内层从几到几。图形题不要一行一行硬编码，除非 n 固定且很小。</p>`
    },
    {
      id: 'break',
      title: 'break 与 continue',
      html: `
        <p><code>break</code> 立即结束当前这一层循环；<code>continue</code> 跳过本轮剩余语句，直接进入下一轮。</p>
        <pre class="code">for (int i = 2; i &lt;= n; i++) {
    if (n % i != 0) continue;
    cout &lt;&lt; i;
    break;
}</pre>
        <p>它们只影响<strong>当前这一层</strong>。在嵌套循环里想一次跳出两层，可以用标志变量或把逻辑封装成函数后 <code>return</code>。</p>`
    },
    {
      id: 'prime',
      title: '质数判断与枚举',
      html: `
        <p>质数是大于 1 且只有 1 和自身两个因数的整数。判断 n 是否为质数，只需试除到 √n：若存在因数 i，则必有一个因数不超过 √n。</p>
        <pre class="code">bool isPrime(int n) {
    if (n &lt; 2) return false;
    for (int i = 2; i * i &lt;= n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}</pre>
        <p>用 <code>i * i &lt;= n</code> 而不是 <code>sqrt(n)</code> 可以避免浮点误差。枚举质数时，1 不是质数；2 是唯一的偶质数。</p>`
    },
    {
      id: 'digit',
      title: '数位拆分与数字反转',
      html: `
        <p>十进制数的每一位可以通过“取模 10 得到末位，除以 10 去掉末位”反复取出。</p>
        <pre class="code">int x = 1234, rev = 0;
while (x &gt; 0) {
    int d = x % 10;
    rev = rev * 10 + d;
    x /= 10;
}
// rev = 4321</pre>
        <p>统计数位、求各位和、判断回文都用这个模板。注意 0 和负数要单独处理；反转后可能超出 int 范围时用 <code>long long</code>。</p>`
    }
  ],
  quizzes: [
    {
      q: '要计算 1 + 2 + … + n，下面哪个 for 循环正确？',
      options: ['for (int i = 1; i < n; i++) sum += i;', 'for (int i = 1; i <= n; i++) sum += i;', 'for (int i = 0; i <= n; i++) sum += i;', 'for (int i = n; i > 0; i--) sum -= i;'],
      answer: 1,
      explain: '要包含 n，循环条件应为 i <= n，且从 1 开始累加。'
    },
    {
      q: 'while 与 do-while 的主要区别是？',
      options: ['do-while 不能用 break', 'while 至少执行一次', 'do-while 至少执行一次', '两者完全等价'],
      answer: 2,
      explain: 'while 先判断后执行；do-while 先执行一次再判断，因此至少执行一次。'
    },
    {
      q: '在循环中遇到 continue 会怎样？',
      options: ['结束整个程序', '跳出当前循环', '跳过本轮剩余语句，进入下一轮', '重新开始当前这一轮'],
      answer: 2,
      explain: 'continue 只跳过本轮循环体剩余部分，不结束整个循环。'
    },
    {
      q: '判断 n 是否为质数，循环条件写成哪个更安全？',
      options: ['i <= n', 'i < n', 'i * i <= n', 'i <= n / 2'],
      answer: 2,
      explain: '试除到 √n 即可；i*i <= n 避免 sqrt 的浮点误差，也减少循环次数。'
    },
    {
      q: '计算 20! 时，结果变量应选择什么类型？',
      options: ['int', 'char', 'long long', 'bool'],
      answer: 2,
      explain: '20! ≈ 2.43×10¹⁸，超过 int 范围，但仍在 long long 范围内。'
    },
    {
      q: '数字反转的核心语句是？',
      options: ['rev = rev + d', 'rev = rev * 10 + d', 'rev = d * 10 + rev', 'rev = rev / 10 + d'],
      answer: 1,
      explain: '每次把已反转的部分整体左移一位，再加上新取出的末位 d。'
    },
    {
      q: '打印 n 行直角三角形，外层循环通常控制什么？',
      options: ['每行的字符数', '行号', '空格总数', '字符的 ASCII 码'],
      answer: 1,
      explain: '外层循环控制第几行，内层循环根据行号决定这一行输出多少个字符。'
    }
  ]
},

/* ============================================================ 103 */
{
  id: 103,
  title: '【入门4】数组',
  sub: 'Arrays',
  desc: '用一维 / 二维数组批量保存数据：遍历、计数、标记、模拟、矩阵与排序，解决“一次存很多数”的问题。',
  intro: `
    <p class="intro-lead">当题目需要保存一串数、一张表格或一个矩阵时，单个变量就不够用了。数组让同一类型的数据排成一排，用下标访问。本章会从“小鱼比可爱”这种一维遍历，走到校门外的树、彩票摇奖、神奇的幻方、蛇形方阵与杨辉三角。</p>
    <p>C++ 数组下标从 <strong>0</strong> 开始。声明 <code>int a[1005];</code> 后，合法下标是 0 到 1004。多开几个位置（比如题目 n ≤ 1000 就开 1005）可以避免越界。</p>
    <h3>本章学习路线</h3>
    <ul>
      <li><strong>一维数组：</strong>声明、读入、遍历、求最值。</li>
      <li><strong>标记数组：</strong>用下标表示状态，如“这棵树被移走了吗”。</li>
      <li><strong>二维数组：</strong>矩阵、方阵、坐标与方向。</li>
      <li><strong>模拟：</strong>按题意一步步改变数组状态。</li>
      <li><strong>排序：</strong><code>sort(a, a + n)</code> 与自定义比较。</li>
    </ul>
    <div class="note"><b>易错：</b>数组越界不会总报错，可能悄悄改掉别的变量。循环边界写 <code>i &lt; n</code> 还是 <code>i &lt;= n</code>，取决于你存的是 0..n-1 还是 1..n。</div>`,
  knowledge: [
    {
      id: 'array',
      title: '一维数组的声明与访问',
      html: `
        <p>数组把多个同类型元素连续存放，用下标访问。全局数组默认初始化为 0，局部数组不会自动清零。</p>
        <pre class="code">int a[1005];              // 下标 0..1004
for (int i = 0; i &lt; n; i++) {
    cin &gt;&gt; a[i];
}
cout &lt;&lt; a[0] &lt;&lt; ' ' &lt;&lt; a[n - 1];</pre>
        <p>题目规模是 n 时，数组大小至少开 n+1；如果下标从 1 开始，就开 n+5。不要把数组开得过大导致栈溢出，局部大数组可以放到全局或使用 <code>vector</code>。</p>`
    },
    {
      id: 'traverse',
      title: '遍历、最值与统计',
      html: `
        <p>遍历是数组题的基本功：从头到尾访问每个元素，做累加、比较或计数。</p>
        <pre class="code">int mx = a[0];
for (int i = 1; i &lt; n; i++) {
    if (a[i] &gt; mx) mx = a[i];
}
int cnt = 0;
for (int i = 0; i &lt; n; i++) {
    if (a[i] % 2 == 0) cnt++;
}</pre>
        <p>求最小值时把初值设为 <code>a[0]</code> 或一个足够大的数；计数前把计数器清零。二维数组遍历需要两层循环。</p>`
    },
    {
      id: 'bucket',
      title: '标记数组与桶计数',
      html: `
        <p>当下标本身有含义时，数组可以当“标记表”或“桶”使用。例如统计每个数字出现次数：</p>
        <pre class="code">int cnt[1005] = {0};
for (int i = 0; i &lt; n; i++) {
    int x; cin &gt;&gt; x;
    cnt[x]++;
}</pre>
        <p>校门外的树用 <code>tree[l..r] = 1</code> 标记被移走；彩票摇奖用 <code>cnt[中奖号码]++</code> 统计。注意桶的大小要覆盖数据的最大值。</p>`
    },
    {
      id: 'matrix',
      title: '二维数组与矩阵',
      html: `
        <p>二维数组 <code>a[i][j]</code> 常用来表示矩阵，i 是行、j 是列。</p>
        <pre class="code">int a[105][105];
for (int i = 1; i &lt;= n; i++)
    for (int j = 1; j &lt;= m; j++)
        cin &gt;&gt; a[i][j];</pre>
        <p>做方阵题时先确定行列范围与方向。蛇形方阵、幻方、杨辉三角都需要明确“下一个位置在哪”，再处理边界与已填格。</p>`
    },
    {
      id: 'sim',
      title: '模拟与方向控制',
      html: `
        <p>模拟题没有复杂算法，重点是忠实还原题意。可以用方向数组减少重复代码：</p>
        <pre class="code">int dx[4] = {0, 1, 0, -1};
int dy[4] = {1, 0, -1, 0};
// 依次尝试右、下、左、上</pre>
        <p>每走一步检查是否越界、是否已访问；不行就换方向。插火把、扫雷类题目则用二维标记数组记录被照亮的位置，最后统计未标记数量。</p>`
    },
    {
      id: 'sort',
      title: '排序：sort 与自定义比较',
      html: `
        <p><code>sort</code> 默认从小到大排序，需要包含 <code>&lt;algorithm&gt;</code>。对数组 a 的前 n 个元素排序：</p>
        <pre class="code">#include &lt;algorithm&gt;
sort(a, a + n);              // 升序
sort(a, a + n, greater&lt;int&gt;()); // 降序</pre>
        <p>结构体排序时写比较函数：<code>bool cmp(Node a, Node b){ return a.score &gt; b.score; }</code>。本章的“旗鼓相当的对手”“评等级”会在函数与结构体章节进一步展开。</p>`
    }
  ],
  quizzes: [
    {
      q: '声明 int a[10]; 后，合法下标范围是？',
      options: ['1 到 10', '0 到 10', '0 到 9', '任意整数'],
      answer: 2,
      explain: 'C++ 数组下标从 0 开始，长度为 10 的数组下标是 0..9。'
    },
    {
      q: '题目 n ≤ 1000，读入 a[1] 到 a[n]，数组至少应开多大？',
      options: ['a[1000]', 'a[1001] 或更大', 'a[10]', 'a[n]'],
      answer: 1,
      explain: '下标最大到 n=1000，因此至少需要 1001 个元素；通常再留余量。'
    },
    {
      q: '用数组统计每个数字出现次数，这种做法常被称为？',
      options: ['二分', '桶计数 / 标记数组', '递归', '字符串匹配'],
      answer: 1,
      explain: '把数字本身当下标，数组元素当计数器，就是桶计数。'
    },
    {
      q: '遍历二维数组 a[n][m]，内层循环通常控制什么？',
      options: ['行号', '列号', '数组长度', '元素个数'],
      answer: 1,
      explain: '外层控制行 i，内层控制列 j，才能访问每个 a[i][j]。'
    },
    {
      q: '对数组 a 的前 n 个元素升序排序，正确写法是？',
      options: ['sort(a, a + n);', 'sort(a, n);', 'sort(a + 1, a + n);', 'sort(a);'],
      answer: 0,
      explain: 'sort 接收左闭右开区间，a 到 a+n 正好覆盖前 n 个元素。'
    },
    {
      q: '模拟“蛇形填数”时，方向数组的主要作用是？',
      options: ['自动排序', '把四个方向的坐标变化写成表，循环取用', '计算数组长度', '防止数组越界'],
      answer: 1,
      explain: 'dx/dy 把方向变化数据化，配合取模就能依次尝试右、下、左、上。'
    }
  ]
},

/* ============================================================ 104 */
{
  id: 104,
  title: '【入门5】字符串',
  sub: 'Strings',
  desc: '读整行、处理字符、大小写转换、查找与截取、统计词频，解决所有“文字类”入门题。',
  intro: `
    <p class="intro-lead">字符串题考的是“把文字当作数据来处理”。本章会用到 <code>string</code>、<code>getline</code>、字符 ASCII 码、<code>find</code>、<code>substr</code> 以及逐字符统计。看似零碎，其实套路很固定。</p>
    <p>首先要分清 <code>cin &gt;&gt; s</code> 与 <code>getline(cin, s)</code>：前者遇到空格就停，后者读一整行（包括空格）。题目说“一行文字”时，通常必须用 getline。</p>
    <h3>本章学习路线</h3>
    <ul>
      <li><strong>读入：</strong><code>cin &gt;&gt;</code> 与 <code>getline</code> 的选择。</li>
      <li><strong>字符：</strong>ASCII 码、大小写转换、数字字符转数值。</li>
      <li><strong>查找：</strong><code>find</code>、<code>substr</code>、按空格切分。</li>
      <li><strong>统计：</strong>数组计数、忽略大小写。</li>
      <li><strong>模拟：</strong>凯撒密码、键盘、单词覆盖。</li>
    </ul>
    <div class="note"><b>易错：</b>用 <code>cin &gt;&gt; n</code> 读数字后紧接着 <code>getline</code>，会先读到残留的换行符。解决方法是先 <code>getchar()</code> 或用 <code>cin.ignore()</code>。</div>`,
  knowledge: [
    {
      id: 'string',
      title: 'string 与整行读入',
      html: `
        <p><code>string</code> 比字符数组更方便：可以赋值、拼接、比较、取长度。</p>
        <pre class="code">#include &lt;string&gt;
string s;
getline(cin, s);      // 读一整行，包含空格
cout &lt;&lt; s.size();     // 字符个数
cout &lt;&lt; s[0];         // 第一个字符</pre>
        <p><code>cin &gt;&gt; s</code> 读到空白为止，适合单个单词；<code>getline</code> 读一整行。混用时注意清除输入缓冲区里的换行。</p>`
    },
    {
      id: 'char',
      title: '字符与 ASCII',
      html: `
        <p><code>char</code> 本质是一个小整数，存的是字符的 ASCII 码。常见关系：<code>'0'</code> 是 48，<code>'A'</code> 是 65，<code>'a'</code> 是 97，大小写相差 32。</p>
        <pre class="code">char c = 'A';
cout &lt;&lt; (int)c;          // 65
cout &lt;&lt; (char)(c + 1);   // B
int d = c - '0';         // 字符数字转数值</pre>
        <p>判断字符类型可用 <code>isdigit</code>、<code>isalpha</code>、<code>islower</code>、<code>isupper</code>，需要 <code>&lt;cctype&gt;</code>。它们对初学者更直观。</p>`
    },
    {
      id: 'case',
      title: '大小写转换',
      html: `
        <p>大写字母 +32 变小写，小写字母 −32 变大写。可以手写，也可以用 <code>tolower</code> / <code>toupper</code>。</p>
        <pre class="code">for (char &amp;c : s) {
    if (c &gt;= 'a' &amp;&amp; c &lt;= 'z') c -= 32;
}
// 或者
for (char &amp;c : s) c = toupper(c);</pre>
        <p>统计单词出现次数时，通常先把两边都转成同一种大小写，再比较。注意只转换字母，不要动数字和标点。</p>`
    },
    {
      id: 'substr',
      title: '查找、截取与切分',
      html: `
        <p><code>find</code> 返回子串第一次出现的位置，找不到返回 <code>string::npos</code>；<code>substr(pos, len)</code> 截取子串。</p>
        <pre class="code">size_t p = s.find("abc");
if (p != string::npos) {
    cout &lt;&lt; p;
}
string t = s.substr(2, 3); // 从下标 2 起取 3 个字符</pre>
        <p>按空格切分单词可以用 <code>stringstream</code>：</p>
        <pre class="code">#include &lt;sstream&gt;
stringstream ss(line);
string w;
while (ss &gt;&gt; w) {
    // 处理单词 w
}</pre>`
    },
    {
      id: 'count',
      title: '字符统计与桶数组',
      html: `
        <p>统计每个字母出现次数，用大小为 26 或 128 的数组当桶：</p>
        <pre class="code">int cnt[128] = {0};
for (char c : s) cnt[c]++;
for (char c = 'A'; c &lt;= 'Z'; c++) {
    if (cnt[c]) cout &lt;&lt; c &lt;&lt; ' ' &lt;&lt; cnt[c] &lt;&lt; '\\n';
}</pre>
        <p>标题统计、笨小猴、垂直柱状图都靠这类统计。统计前想清楚：是否区分大小写？是否统计空格？是否只统计字母？</p>`
    },
    {
      id: 'parse',
      title: '字符串解析与模拟',
      html: `
        <p>有些题给出一行混合了数字、字母、空格的文本，需要按规则拆开。常用手段：逐字符扫描、<code>stringstream</code>、<code>find</code> + <code>substr</code>。</p>
        <pre class="code">long long num = 0;
for (char c : s) {
    if (c &gt;= '0' &amp;&amp; c &lt;= '9') {
        num = num * 10 + (c - '0');
    }
}</pre>
        <p>凯撒密码、手机按键、口算练习题都是“按规则转换字符”的模拟题。把规则写成表格（如每个字母对应哪个按键），代码就会很直接。</p>`
    }
  ],
  quizzes: [
    {
      q: '要读入一行可能包含空格的文字，应该使用？',
      options: ['cin >> s', 'getline(cin, s)', 'scanf("%s", s)', 'cin.get(s)'],
      answer: 1,
      explain: 'cin >> 遇到空格就停止；getline 才能读到整行。'
    },
    {
      q: '字符 \'a\' 与 \'A\' 的 ASCII 码相差多少？',
      options: ['16', '26', '32', '48'],
      answer: 2,
      explain: "'a' 是 97，'A' 是 65，相差 32。"
    },
    {
      q: '把字符串 s 中的小写字母全部转成大写，下面哪种写法可行？',
      options: ['for (char c : s) c -= 32;', 'for (char &c : s) if (c >= \'a\' && c <= \'z\') c -= 32;', 's += 32;', 's = toupper(s);'],
      answer: 1,
      explain: '需要用引用 char &c 修改原字符串，并且只转换小写字母。'
    },
    {
      q: 's.find("abc") 找不到子串时返回什么？',
      options: ['0', '-1', 'string::npos', 'true'],
      answer: 2,
      explain: 'find 找不到时返回 string::npos，通常与它比较判断。'
    },
    {
      q: '统计一段文字中每个字母出现次数，最合适的数据结构是？',
      options: ['一个 int 变量', '大小为 26 或 128 的计数数组', '一个 double', '一个 bool'],
      answer: 1,
      explain: '以字符 ASCII 码为下标做桶计数，可以一次遍历完成统计。'
    }
  ]
},

/* ============================================================ 105 */
{
  id: 105,
  title: '【入门6】函数与结构体',
  sub: 'Functions & Structs',
  desc: '把重复逻辑封装成函数，把一组相关数据封装成结构体：距离、质数筛、排序、递归与信息管理。',
  intro: `
    <p class="intro-lead">当代码开始变长，就需要“封装”。函数把一段逻辑起个名字，结构体把一组相关的数据打包在一起。本章的距离函数、质数筛、闰年展示、歌唱比赛、最厉害的学生，都是封装思想的具体应用。</p>
    <p>函数让主程序更像“目录”：读入、计算、输出各司其职；结构体让“一个学生的姓名、语文、数学、英语”不再散落在多个数组里。后面的算法学习也会一直用到它们。</p>
    <h3>本章学习路线</h3>
    <ul>
      <li><strong>函数：</strong>返回类型、参数、调用与返回值。</li>
      <li><strong>递归：</strong>自己调用自己，必须有终止条件。</li>
      <li><strong>结构体：</strong>把多个字段组合成一个类型。</li>
      <li><strong>结构体排序：</strong>写比较函数，按多关键字排序。</li>
      <li><strong>作用域：</strong>局部变量、全局变量与参数传递。</li>
    </ul>
    <div class="note"><b>建议：</b>函数名用动词或清晰的名词，如 <code>dist</code>、<code>isPrime</code>、<code>isLeap</code>；结构体名用名词，如 <code>Student</code>。命名清楚，代码自然好读。</div>`,
  knowledge: [
    {
      id: 'func',
      title: '函数的定义与调用',
      html: `
        <p>函数由返回类型、函数名、参数列表和函数体组成。没有返回值时用 <code>void</code>。</p>
        <pre class="code">double dist(double x1, double y1, double x2, double y2) {
    return sqrt((x1 - x2) * (x1 - x2) + (y1 - y2) * (y1 - y2));
}

int main() {
    cout &lt;&lt; dist(0, 0, 3, 4); // 5
}</pre>
        <p>函数应尽量短小、只做一件事。定义在 <code>main</code> 之前，或在之前写函数声明。返回类型要与 <code>return</code> 的表达式匹配。</p>`
    },
    {
      id: 'param',
      title: '参数传递与返回值',
      html: `
        <p>普通参数是“值传递”，函数内修改不会影响外面的变量；加 <code>&amp;</code> 变成引用传递，可以直接修改实参。</p>
        <pre class="code">void addOne(int x) { x++; }      // 不影响外面
void addOne2(int &amp;x) { x++; }    // 影响外面
bool isLeap(int y) {
    return (y % 4 == 0 &amp;&amp; y % 100 != 0) || y % 400 == 0;
}</pre>
        <p>需要返回多个结果时，可以用引用参数，或返回结构体。递归函数一定要有终止条件，否则会栈溢出。</p>`
    },
    {
      id: 'recur',
      title: '递归',
      html: `
        <p>递归是函数直接或间接调用自己，把大问题化成同类的更小问题。两个必备要素：<strong>终止条件</strong>与<strong>递推关系</strong>。</p>
        <pre class="code">long long fact(int n) {
    if (n &lt;= 1) return 1;      // 终止
    return n * fact(n - 1);    // 递推
}</pre>
        <p>赦免战俘、猴子吃桃都可以用递归或递推解决。递归层数很深时（如上万层）可能栈溢出，入门题一般不会这么深。</p>`
    },
    {
      id: 'struct',
      title: '结构体',
      html: `
        <p>结构体把多个不同类型的数据组合成一个整体，适合表示“学生”“点”“矩形”等对象。</p>
        <pre class="code">struct Student {
    string name;
    int chinese, math, english;
    int total() {
        return chinese + math + english;
    }
};

Student a;
a.name = "Tom";
a.chinese = 90;</pre>
        <p>结构体内可以定义成员函数（如 <code>total()</code>），让数据与操作放在一起。数组元素也可以是结构体：<code>Student s[1005];</code>。</p>`
    },
    {
      id: 'sortstruct',
      title: '结构体排序与多关键字',
      html: `
        <p>用 <code>sort</code> 排序结构体时，需要告诉它“谁排在前面”。写一个返回 bool 的比较函数：</p>
        <pre class="code">bool cmp(const Student &amp;a, const Student &amp;b) {
    if (a.total() != b.total()) return a.total() &gt; b.total();
    return a.name &lt; b.name;
}
sort(s, s + n, cmp);</pre>
        <p>比较函数要满足严格弱序：不能对相等元素返回 true。多关键字排序时按题目优先级依次比较，第一关键字相同再比第二关键字。</p>`
    },
    {
      id: 'scope',
      title: '作用域与全局变量',
      html: `
        <p>在函数内部声明的变量是局部变量，只在函数内有效；在所有函数外声明的是全局变量，整个文件可见，且默认初始化为 0。</p>
        <pre class="code">int n;            // 全局，默认 0
int a[1005];      // 大数组放全局，避免栈溢出

int main() {
    int sum = 0;  // 局部
}</pre>
        <p>全局变量方便但不要滥用；能用参数传递就优先用参数。数组较大时（如 10⁶ 个 int）应放在全局或使用动态分配。</p>`
    }
  ],
  quizzes: [
    {
      q: '函数 double dist(...) 中没有 return 语句，会发生什么？',
      options: ['自动返回 0', '编译错误或未定义行为', '返回最后一个参数', '程序一定崩溃并给出提示'],
      answer: 1,
      explain: '非 void 函数必须返回对应类型的值，否则行为未定义，编译器通常会警告。'
    },
    {
      q: '想让函数修改调用者的变量 x，参数应写成？',
      options: ['int x', 'int &x', 'const int x', 'void x'],
      answer: 1,
      explain: '引用参数 int &x 让函数直接操作原变量。'
    },
    {
      q: '递归函数最重要的两个组成部分是？',
      options: ['循环与数组', '终止条件与递推关系', '输入与输出', '结构体与排序'],
      answer: 1,
      explain: '没有终止条件会无限递归；没有递推关系就无法把问题化小。'
    },
    {
      q: '定义 struct Student { string name; int score; }; 后，正确访问方式是？',
      options: ['Student.name', 'Student->name', 's.name', 's->name（s 是普通对象时）'],
      answer: 2,
      explain: '普通结构体对象用点号访问成员；指针才用 ->。'
    },
    {
      q: '用 sort 给结构体按总分从高到低排序，比较函数应返回？',
      options: ['a.total() > b.total()', 'a.total() < b.total()', 'a.total() + b.total()', 'a.total() == b.total()'],
      answer: 0,
      explain: '比较函数表示“a 是否应排在 b 前面”；从高到低写 >。'
    }
  ]
}
];
