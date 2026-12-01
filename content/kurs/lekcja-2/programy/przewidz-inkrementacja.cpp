#include <iostream>
using namespace std;

int main()
{
    int strzaly = 5;
    int a = strzaly++;
    int b = ++strzaly;
    cout << a << " " << b << " " << strzaly << endl;
    return 0;
}
