#include <iostream>
#include <string>
using namespace std;

void okrzyk(string imie, int ile)
{
    for (int i = 0; i < ile; i++)
    {
        cout << imie << ": Do boju!" << endl;
    }
}

int main()
{
    okrzyk("Borin", 2);
    okrzyk("Aria", 1);
    return 0;
}
