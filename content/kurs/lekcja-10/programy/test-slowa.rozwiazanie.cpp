#include <iostream>
#include <string>
using namespace std;

int main()
{
    string zdanie;
    getline(cin, zdanie);

    // Nowe słowo zaczyna się tam, gdzie znak nie jest spacją,
    // a poprzedni był spacją (albo to początek zdania).
    int slowa = 0;
    int dlugosc = zdanie.length();
    for (int i = 0; i < dlugosc; i++)
    {
        if (zdanie[i] != ' ' && (i == 0 || zdanie[i - 1] == ' '))
        {
            slowa++;
        }
    }
    cout << "Słowa: " << slowa << endl;
    return 0;
}
