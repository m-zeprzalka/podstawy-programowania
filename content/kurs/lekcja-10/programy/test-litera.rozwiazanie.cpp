#include <iostream>
#include <string>
using namespace std;

int main()
{
    string slowo;
    cin >> slowo;

    int ile = 0;
    int dlugosc = slowo.length();
    for (int i = 0; i < dlugosc; i++)
    {
        if (slowo[i] == 'a')
        {
            ile++;
        }
    }
    cout << "Litera a: " << ile << endl;

    return 0;
}
