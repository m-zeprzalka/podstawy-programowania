#include <iostream>
using namespace std;

void cios()
{
    static int combo = 0;   // static pamięta wartość między wywołaniami
    combo++;
    cout << "Combo x" << combo << endl;
}

int main()
{
    cios();
    cios();
    cios();
    return 0;
}
