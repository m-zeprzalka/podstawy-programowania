#include <iostream>
#include <string>
using namespace std;

class Tarcza
{
public:
    Tarcza()
    {
        wytrzymalosc = 20;
    }

    void setWytrzymalosc(int nowa)
    {
        if (nowa >= 0 && nowa <= 100)
        {
            wytrzymalosc = nowa;
        }
    }

    int getWytrzymalosc()
    {
        return wytrzymalosc;
    }

private:
    int wytrzymalosc;
};

int main()
{
    Tarcza t;
    t.setWytrzymalosc(150);
    cout << t.getWytrzymalosc() << " ";
    t.setWytrzymalosc(60);
    t.setWytrzymalosc(-10);
    cout << t.getWytrzymalosc() << endl;
    return 0;
}
